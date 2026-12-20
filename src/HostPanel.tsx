import { useState, type ChangeEvent } from 'react';
import { allocate, makeTables, parseCsv, stats, updateFamily, type Family, type Table } from './seat';
import { seatRows, seatText } from './rows';
import { TABLES, LATE_SEATS } from './config';
import { apiConfigured, savePlan, sendNotify } from './api';
import { Hall, HallLegend } from './Hall';

const SAMPLE = [
  'family,people,seniors,wheelchairs,phone,keep_apart',
  'Sharma,4,1,0,5550000001,',
  'Verma,2,0,0,5550000002,Gupta',
  'Gupta,3,1,1,5550000003,Verma',
  'Patel,6,0,0,5550000004,',
  'Khan,5,2,0,5550000005,',
  'Iyer,4,0,0,5550000006,',
  'Das,8,1,1,5550000007,',
  'Banerjee,3,0,0,5550000008,',
  'Singh,10,2,0,5550000009,',
  'Reddy,7,0,0,5550000010,',
  'Mehta,2,1,0,5550000011,',
  'Roy,5,0,1,5550000012,',
].join('\n');

const PALETTE = ['#8b1a3a', '#d9831f', '#0e6f7a', '#2f6b4f', '#3b3a8f', '#b5542f'];

type Props = { tables: Table[]; setTables: (t: Table[]) => void };

export default function HostPanel({ tables, setTables }: Props) {
  const [problems, setProblems] = useState<string[]>([]);
  const [unseated, setUnseated] = useState<string[]>([]);
  const [msg, setMsg] = useState('');
  const [lateName, setLateName] = useState('');
  const [lateSize, setLateSize] = useState(1);
  const [lateSeniors, setLateSeniors] = useState(0);
  const [lateWheel, setLateWheel] = useState(0);
  const [latePhone, setLatePhone] = useState('');
  const [testPhone, setTestPhone] = useState('');
  const [sending, setSending] = useState(false);
  const [notifyMsg, setNotifyMsg] = useState('');
  const [notifyIssues, setNotifyIssues] = useState<string[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  const seated = seatRows(tables);
  const messages = seated.map(r => ({
    to: r.family.phone,
    text: `Namaste ${r.family.id} family! Your seats at the wedding: Table ${r.table}, ${seatText(r)}. See you there!`,
  }));
  const s = stats(tables);
  const lateList = seated.filter(r => r.family.late);
  const sel = tables.find(t => t.no === selected) ?? null;
  const selRows = sel ? seated.filter(r => r.table === sel.no) : [];

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const { families, problems: found } = parseCsv(await file.text());
    const next = makeTables(TABLES, LATE_SEATS);
    setUnseated(allocate(families, next));
    setTables(next);
    setProblems(found);
    setMsg('');
    setSelected(null);
    e.target.value = '';
  }

  async function sendTest() {
    const to = testPhone.trim();
    if (!/^\+\d{11,14}$/.test(to)) { setNotifyMsg('Enter your number like +919876543210'); return; }
    setSending(true);
    setNotifyIssues([]);
    setNotifyMsg('Sending…');
    try {
      await savePlan(tables); // make sure AWS has the plan shown on screen
      const r = await sendNotify({ mode: 'test', to });
      const parts: string[] = [];
      if (r.sms?.ok) parts.push(`SMS accepted by AWS SNS (id ${r.sms.messageId?.slice(0, 8)}…). Check your phone.`);
      else if (r.sms) parts.push(`SMS failed: ${r.sms.reason}`);
      if (r.email?.ok) parts.push('Email test sent to the SNS topic.');
      else if (r.email) parts.push(`Email failed: ${r.email.reason}`);
      setNotifyMsg(parts.join(' '));
    } catch (e) {
      setNotifyMsg(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setSending(false);
    }
  }

  async function sendFamilies(keys?: string[]) {
    const count = keys ? keys.length : messages.length;
    if (!window.confirm(`Send ${count} real SMS message(s) now?`)) return;
    setSending(true);
    setNotifyIssues([]);
    setNotifyMsg('Sending…');
    try {
      await savePlan(tables);
      const r = await sendNotify({ mode: 'send', keys });
      setNotifyMsg(`Sent ${r.sent ?? 0} SMS message(s) through AWS SNS.`);
      setNotifyIssues([
        ...(r.skipped ?? []).map(x => `${x.family}: skipped (${x.reason})`),
        ...(r.failed ?? []).map(x => `${x.family}: failed (${x.reason})`),
      ]);
    } catch (e) {
      setNotifyMsg(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setSending(false);
    }
  }

  function downloadSample() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([SAMPLE], { type: 'text/csv' }));
    a.download = 'guests-sample.csv';
    a.click();
  }

  function editLate(f: Family) {
    setLateName(f.id);
    setLateSize(f.size);
    setLateSeniors(f.seniors);
    setLateWheel(f.wheelchairs);
    setLatePhone(f.phone);
    setMsg(`Change the numbers for ${f.id}, then press Seat family.`);
  }

  function cancelLate(f: Family) {
    if (!window.confirm(`Cancel ${f.id} and free their seats?`)) return;
    const next = structuredClone(tables);
    updateFamily(next, f.key, 0, 0, 0);
    setTables(next);
    setMsg(`${f.id} cancelled. Their seats are free again.`);
  }

  function addLate() {
    const n = lateName.trim();
    const key = n.toLowerCase();
    if (!n || lateSize < 0 || lateSeniors > lateSize || lateWheel > lateSize) { setMsg('Check the name and numbers.'); return; }
    const next = structuredClone(tables);
    const exists = next.some(t => t.guests.some(g => g.key === key));
    const tableOf = () => next.find(t => t.guests.some(g => g.key === key))?.no;

    if (exists) {
      const result = updateFamily(next, key, lateSize, lateSeniors, lateWheel);
      setTables(next);
      if (result === 'removed') setMsg(`${n} cancelled. Their seats are free again.`);
      else if (result === 'same') setMsg(`${n} updated. Still at Table ${tableOf()}.`);
      else if (result === 'moved') setMsg(`${n} moved to Table ${tableOf()}. Send them the new seats.`);
      else setMsg(`No table fits ${n} with this size. Nothing was changed.`);
      return;
    }

    if (lateSize < 1) { setMsg('Enter at least 1 person.'); return; }
    const family: Family = { id: n, key, size: lateSize, seniors: lateSeniors, wheelchairs: lateWheel, phone: latePhone.trim(), avoid: [] };
    const failed = allocate([family], next, true);
    setTables(next);
    setMsg(failed.length ? `No suitable table for ${n}. Arrange manually.` : `${n} has been seated at Table ${tableOf()}.`);
  }

  return (
    <div className="admin">
      <section className="panel">
        <h2 className="h-sec">Guest list <span className="hi">मेहमान सूची</span></h2>
        <div className="row">
          <label className="btn">
            Upload guest CSV
            <input type="file" accept=".csv" onChange={onFile} style={{ display: 'none' }} />
          </label>
          <button className="btn ghost" onClick={downloadSample}>Download sample CSV</button>
        </div>
        <p className="hint">Columns: family, people, seniors, wheelchairs, phone, keep_apart (use ; between several names)</p>
        {problems.map(p => <p className="warn" key={p}>{p}</p>)}
        {unseated.length > 0 && <p className="warn"><b>Could not seat:</b> {unseated.join(', ')}</p>}
      </section>

      <div className="stats">
        <div className="stat"><b>{s.total}</b><span>Total seats</span></div>
        <div className="stat"><b>{s.guests}</b><span>Guests seated</span></div>
        <div className="stat"><b>{s.reservedFree}</b><span>Held for late arrivals</span></div>
        <div className="stat"><b>{s.free}</b><span>Free seats overall</span></div>
      </div>

      <section className="panel">
        <h2 className="h-sec">Hall plan <span className="hi">बैठक व्यवस्था</span></h2>
        <p className="hint">Warmth spreads from the mandap, so the warmest tables sit closest to it. Select a table to see who is seated there.</p>
        <Hall tables={tables} selected={selected} onSelect={setSelected} />
        <HallLegend />
        {sel ? (
          <div className="detail">
            <h3 className="display">Table {sel.no}</h3>
            <p>
              {sel.accessible && <span className="chip">Accessible</span>}
              {sel.draughty && <span className="chip">Draughty</span>}
              {sel.reserved && <span className="chip">Held for late arrivals</span>}
              <span className="chip">{sel.capacity - sel.free} of {sel.capacity} seats in use</span>
            </p>
            {selRows.length === 0 && <p className="hint">Nobody is seated here yet.</p>}
            {selRows.map(r => (
              <div className="fam" key={r.family.key}>
                <span>
                  <i className="dot" style={{ background: PALETTE[selRows.indexOf(r) % PALETTE.length] }} />
                  <b>{r.family.id}</b> · {r.family.size} people
                  {r.family.seniors > 0 && `, ${r.family.seniors} senior`}
                  {r.family.wheelchairs > 0 && `, ${r.family.wheelchairs} wheelchair`}
                  {r.family.late && ' · late arrival'}
                </span>
                <span>{seatText(r)} · {r.family.phone || 'no phone'}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="hint">No table selected.</p>
        )}
      </section>

      <section className="panel">
        <h2 className="h-sec">Late arrival or change <span className="hi">देर से आने वाले मेहमान</span></h2>
        <p className="hint">Type an existing family's name to change its size, or set people to 0 to cancel.</p>
        <div className="form-grid">
          <label>Family name<input className="inp" value={lateName} onChange={e => setLateName(e.target.value)} /></label>
          <label>People<input className="inp" type="number" min="0" max="12" value={lateSize} onChange={e => setLateSize(Number(e.target.value))} /></label>
          <label>Seniors<input className="inp" type="number" min="0" value={lateSeniors} onChange={e => setLateSeniors(Number(e.target.value))} /></label>
          <label>Wheelchairs<input className="inp" type="number" min="0" value={lateWheel} onChange={e => setLateWheel(Number(e.target.value))} /></label>
          <label>Phone<input className="inp" value={latePhone} onChange={e => setLatePhone(e.target.value)} /></label>
          <button className="btn" onClick={addLate}>Seat family</button>
        </div>
        {msg && <p className="okmsg">{msg}</p>}

        <h3 className="display" style={{ fontSize: 26, marginTop: 20 }}>Late arrivals registered ({lateList.length})</h3>
        {lateList.length === 0 && <p className="hint">None yet.</p>}
        {lateList.map(r => (
          <div className="late" key={r.family.key}>
            <span>
              <b>{r.family.id}</b> · {r.family.size} people
              {r.family.seniors > 0 && `, ${r.family.seniors} senior`}
              {r.family.wheelchairs > 0 && `, ${r.family.wheelchairs} wheelchair`}
              {' '}· Table {r.table}, {seatText(r)}
            </span>
            <span className="row">
              <button className="btn ghost small" onClick={() => editLate(r.family)}>Edit</button>
              <button className="btn ghost small" onClick={() => cancelLate(r.family)}>Cancel</button>
              <button className="btn small" disabled={sending || !apiConfigured} onClick={() => sendFamilies([r.family.key])}>Send SMS</button>
            </span>
          </div>
        ))}
      </section>

      <section className="panel">
        <h2 className="h-sec">Notifications <span className="hi">सूचनाएँ</span></h2>
        <p className="hint">Each family's message, as it will be sent:</p>
        {messages.length === 0 && <p className="hint">Upload a guest list to see the messages.</p>}
        {messages.slice(0, 5).map(m => <div className="sms" key={m.to + m.text}><b>{m.to}</b>: {m.text}</div>)}
        {messages.length > 5 && <p className="hint">…and {messages.length - 5} more.</p>}
        <div className="row" style={{ marginTop: 14 }}>
          <input className="inp" style={{ maxWidth: 320 }} placeholder="Your verified number, e.g. +919876543210"
            value={testPhone} onChange={e => setTestPhone(e.target.value)} />
          <button className="btn ghost" disabled={sending || !apiConfigured || !seated.length} onClick={sendTest}>Send me a test SMS</button>
          <button className="btn" disabled={sending || !apiConfigured || !seated.length} onClick={() => sendFamilies()}>Send seats to all families</button>
        </div>
        {notifyMsg && <p className="okmsg">{notifyMsg}</p>}
        {notifyIssues.map(i => <p className="warn" key={i}>{i}</p>)}
      </section>
    </div>
  );
}
