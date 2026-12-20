import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sns = new SNSClient({});
const TABLE = process.env.TABLE || 'SeatingPlan';
const TOPIC_ARN = process.env.TOPIC_ARN || ''; // optional: an SNS topic with an email subscriber
const PLAN_ID = 'wedding';
const PHONE = /^\+\d{11,14}$/;
const MAX_PER_CALL = 500;

const reply = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

async function loadTables() {
  const r = await db.send(new GetCommand({ TableName: TABLE, Key: { planId: PLAN_ID } }));
  return r.Item ? JSON.parse(r.Item.tables) : null;
}

// one message per seated family, built on the server from the saved plan
function allMessages(tables) {
  const out = [];
  for (const t of tables || []) {
    let start = 1;
    for (const g of t.guests) {
      const end = start + g.size - 1;
      const seats = start === end ? `seat ${start}` : `seats ${start}-${end}`;
      out.push({
        key: g.key,
        family: g.id,
        phone: g.phone || '',
        text: `Namaste ${g.id} family! Your seats at the wedding: Table ${t.no}, ${seats}. See you there!`,
      });
      start = end + 1;
    }
  }
  return out;
}

const sendSms = (to, text) =>
  sns.send(new PublishCommand({
    PhoneNumber: to,
    Message: text,
    MessageAttributes: { 'AWS.SNS.SMS.SMSType': { DataType: 'String', StringValue: 'Transactional' } },
  }));

const why = (e) => `${e?.name || 'Error'}: ${String(e?.message || '').slice(0, 140)}`;

export const handler = async (event) => {
  try {
    // PUBLIC: a guest looks up their own seat. Never returns phone numbers.
    if (event.routeKey === 'GET /seat') {
      const name = (event.queryStringParameters?.name || '').trim().toLowerCase();
      if (name.length < 2) return reply(400, { error: 'Type at least 2 letters.' });
      const tables = await loadTables();
      const matches = [];
      for (const t of tables || []) {
        let start = 1;
        for (const g of t.guests) {
          if (g.id.toLowerCase().includes(name)) {
            matches.push({ family: g.id, table: t.no, from: start, to: start + g.size - 1 });
          }
          start += g.size;
        }
      }
      return reply(200, { matches: matches.slice(0, 5) });
    }

    // HOST ONLY (API Gateway checks the Cognito login before this code runs)
    if (event.routeKey === 'GET /plan') {
      return reply(200, { tables: await loadTables() });
    }

    if (event.routeKey === 'PUT /plan') {
      const body = JSON.parse(event.body || '{}');
      if (!Array.isArray(body.tables)) return reply(400, { error: 'tables is missing.' });
      const text = JSON.stringify(body.tables);
      if (text.length > 350000) return reply(413, { error: 'Plan is too large.' });
      await db.send(new PutCommand({
        TableName: TABLE,
        Item: {
          planId: PLAN_ID,
          tables: text,
          updatedAt: new Date().toISOString(),
          updatedBy: event.requestContext?.authorizer?.jwt?.claims?.email ?? 'host',
        },
      }));
      return reply(200, { saved: true });
    }

    if (event.routeKey === 'POST /notify') {
      const body = JSON.parse(event.body || '{}');
      const messages = allMessages(await loadTables());
      if (!messages.length) return reply(400, { error: 'No saved plan to notify. Upload a CSV first.' });

      // one test message, to a number the host types (and to the email topic if set up)
      if (body.mode === 'test') {
        if (!PHONE.test(body.to || '')) return reply(400, { error: 'Enter your number like +919876543210.' });
        const text = `[TEST] ${messages[0].text}`;
        const result = { mode: 'test', family: messages[0].family, sms: null, email: null };
        try {
          const r = await sendSms(body.to, text);
          result.sms = { ok: true, messageId: r.MessageId };
        } catch (e) {
          result.sms = { ok: false, reason: why(e) };
        }
        if (TOPIC_ARN) {
          try {
            await sns.send(new PublishCommand({ TopicArn: TOPIC_ARN, Subject: 'Wedding seating test', Message: text }));
            result.email = { ok: true };
          } catch (e) {
            result.email = { ok: false, reason: why(e) };
          }
        }
        return reply(200, result);
      }

      // real messages: to every family, or only to the families listed in keys
      if (body.mode === 'send') {
        const keys = Array.isArray(body.keys) ? body.keys : null;
        const chosen = keys ? messages.filter(m => keys.includes(m.key)) : messages;
        if (chosen.length > MAX_PER_CALL) return reply(413, { error: 'Too many messages in one call.' });

        const skipped = [];
        const failed = [];
        let sent = 0;
        const ready = chosen.filter(m => {
          if (PHONE.test(m.phone)) return true;
          skipped.push({ family: m.family, reason: 'no valid phone number' });
          return false;
        });
        for (let i = 0; i < ready.length; i += 5) {
          const batch = ready.slice(i, i + 5);
          const results = await Promise.allSettled(batch.map(m => sendSms(m.phone, m.text)));
          results.forEach((r, j) => {
            if (r.status === 'fulfilled') sent += 1;
            else failed.push({ family: batch[j].family, reason: why(r.reason) });
          });
        }
        return reply(200, { mode: 'send', sent, skipped, failed });
      }
      return reply(400, { error: 'Unknown mode.' });
    }

    return reply(404, { error: 'Unknown route.' });
  } catch (err) {
    console.error(err);
    return reply(500, { error: 'Server error.' });
  }
};
