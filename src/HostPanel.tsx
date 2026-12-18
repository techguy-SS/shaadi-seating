import { useState, type ChangeEvent } from 'react';
import { allocate, makeTables, parseCsv, stats, updateFamily, type Family, type Table } from './seat';
import { seatRows, seatText } from './rows';
import { TABLES, LATE_SEATS } from './config';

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

  const seated = seatRows(tables);
  const messages = seated.map(r => ({
    to: r.family.phone,
    text: `Namaste ${r.family.id} family! Your seats at the wedding: Table ${r.table}, ${seatText(r)}. See you there!`,
  }));
  const s = stats(tables);
  const lateList = seated.filter(r => r.family.late);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const { families, problems: found } = parseCsv(await file.text());
    const next = makeTables(TABLES, LATE_SEATS);
    setUnseated(allocate(families, next));
    setTables(next);
    setProblems(found);
    setMsg('');
    e.target.value = '';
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
    setMsg(`Change the numbers for ${f.id}, then click Seat.`);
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
    <div className="card">
      <h2>Host panel</h2>
      <div className="row">
        <label className="btn">
          📄 Upload guest CSV
          <input type="file" accept=".csv" onChange={onFile} style={{ display: 'none' }} />
        </label>
        <button onClick={downloadSample}>Download sample CSV</button>
      </div>
      <p>Columns: family, people, seniors, wheelchairs, phone, keep_apart (use ; between several names)</p>

      <div className="stats">
        <div className="stat"><b>{s.total}</b>Total seats</div>
        <div className="stat"><b>{s.guests}</b>Guests seated</div>
        <div className="stat"><b>{s.reservedFree}</b>Held for late arrivals</div>
        <div className="stat"><b>{s.free}</b>Free seats overall</div>
      </div>

      {problems.map(p => <p className="warn" key={p}>⚠️ {p}</p>)}
      {unseated.length > 0 && <p className="warn">❌ Could not seat: {unseated.join(', ')}</p>}

      <h3>Late arrival or change a family</h3>
      <div className="row">
        <input placeholder="Family name" value={lateName} onChange={e => setLateName(e.target.value)} />
        <input type="number" min="0" max="12" title="People" value={lateSize} onChange={e => setLateSize(Number(e.target.value))} style={{ width: 70 }} />
        <input type="number" min="0" title="Seniors" value={lateSeniors} onChange={e => setLateSeniors(Number(e.target.value))} style={{ width: 70 }} />
        <input type="number" min="0" title="Wheelchairs" value={lateWheel} onChange={e => setLateWheel(Number(e.target.value))} style={{ width: 70 }} />
        <input placeholder="Phone" value={latePhone} onChange={e => setLatePhone(e.target.value)} />
        <button onClick={addLate}>Seat</button>
      </div>
      <p>(people, seniors, wheelchairs). Type an existing family's name to change its size, or 0 people to cancel.</p>
      <p><b>{msg}</b></p>

      <h3>Late arrivals registered ({lateList.length})</h3>
      {lateList.length === 0 && <p>None yet.</p>}
      {lateList.map(r => (
        <div className="sms" key={r.family.key}>
          <b>{r.family.id}</b> · {r.family.size} people
          {r.family.seniors > 0 && `, ${r.family.seniors} senior`}
          {r.family.wheelchairs > 0 && `, ${r.family.wheelchairs} wheelchair`}
          {' '}· Table {r.table}, {seatText(r)}
          <button style={{ padding: '4px 10px', marginLeft: 8 }} onClick={() => editLate(r.family)}>✏️ Edit</button>
          <button style={{ padding: '4px 10px', marginLeft: 4 }} onClick={() => cancelLate(r.family)}>❌ Cancel</button>
        </div>
      ))}

      <h3>Tables</h3>
      <p>♿ accessible &nbsp; ❄️ draughty &nbsp; ⏳ held for late arrivals</p>
      <div className="grid">
        {tables.map(t => (
          <div key={t.no} className={`tcard ${t.reserved ? 'res' : ''}`}>
            <b>Table {t.no}</b> {t.accessible && '♿'} {t.draughty && '❄️'} {t.reserved && '⏳'}
            <small>{t.capacity - t.free}/{t.capacity} seats used</small>
            {t.guests.map(g => <div key={g.key}>{g.id} ({g.size}){g.late ? ' · late' : ''}</div>)}
          </div>
        ))}
      </div>

      <h3>Notifications (preview)</h3>
      {messages.slice(0, 5).map(m => <div className="sms" key={m.to + m.text}><b>{m.to}</b>: {m.text}</div>)}
      {messages.length > 5 && <p>…and {messages.length - 5} more.</p>}
      <p><i>Sending through AWS SNS comes in Phase 3.</i></p>
    </div>
  );
}
