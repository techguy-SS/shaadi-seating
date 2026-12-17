import { useState } from 'react';
import { seat, makeTables, type Family } from './seat';

const LAMBDA_URL = 'https://qd4utat3hn7kcgra7tku4w6m7y0cfivq.lambda-url.ap-southeast-2.on.aws/'; // <-- your Lambda Function URL

const guest = (id: string, size: number, elder = false, wheelchair = false, avoid: string[] = []): Family =>
  ({ id, size, elder, wheelchair, avoid });

function firstPlan() {
  const tables = makeTables();
  seat([
    guest('Aritra Saha', 2),
    guest('Sharma', 4, true),
    guest('Verma uncle', 2, false, false, ['Gupta uncle']),
    guest('Gupta uncle', 3, false, true),
  ], tables);
  return tables;
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Great+Vibes&family=Lora&display=swap');
body { margin:0; min-height:100vh; background:linear-gradient(#fdf4ec 35%, #f3d9b1); color:#6b0f24; font-family:Lora,serif; text-align:center; }
main { max-width:620px; margin:auto; padding:30px 16px; }
h1 { font-family:'Great Vibes',cursive; font-weight:400; font-size:52px; margin:8px; color:#6b0f24; }
input, select, button { font:inherit; padding:14px; border-radius:10px; border:1px solid #d9b56c; }
button { background:#7a0c22; color:#fff; cursor:pointer; }
.row { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
.card { background:#fffaf3; border:2px solid #d9b56c; border-radius:18px; padding:20px; margin-top:24px; box-shadow:0 8px 24px #0002; }
.details { background:#fbe3df; border-radius:12px; padding:14px; font-size:22px; }
details { margin-top:30px; }
`;

export default function App() {
  const [tables, setTables] = useState(firstPlan);
  const [name, setName] = useState('');
  const [searched, setSearched] = useState('');
  const [newName, setNewName] = useState('');
  const [size, setSize] = useState(1);
  const [need, setNeed] = useState('none');
  const [message, setMessage] = useState('');

  const results = tables.flatMap(t => {
    let start = 1;
    return t.guests.map(g => {
      const r = { name: g.id, table: t.no, from: start, to: start + g.size - 1 };
      start += g.size;
      return r;
    });
  }).filter(r => searched && r.name.toLowerCase().includes(searched));

  async function addFamily() {
    const id = newName.trim();
    if (!id || size < 1) return setMessage('Enter a name and number of people.');
    if (tables.some(t => t.guests.some(g => g.id.toLowerCase() === id.toLowerCase())))
      return setMessage('This name is already seated.');
    setMessage('Asking AWS Lambda...');
    try {
      const res = await fetch(LAMBDA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tables, family: guest(id, size, need === 'elder', need === 'wheelchair') }),
      });
      const data = await res.json();
      setTables(data.tables);
      setMessage(data.failed.length ? 'No suitable table. Please arrange manually.' : `${id} has been seated by AWS Lambda.`);
    } catch {
      setMessage('Could not reach AWS. Try again.');
    }
  }

  return (
    <main>
      <style>{css}</style>
      <div style={{ fontSize: 36 }}>🌹💍🌹</div>
      <h1>Wedding Seating Arrangement</h1>
      <p>Find your seat with ease</p>
      <div className="row">
        <input placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
        <button onClick={() => setSearched(name.trim().toLowerCase())}>🔍 Find My Seat</button>
      </div>

      {results.map(r => (
        <div className="card" key={r.name}>
          <div style={{ fontSize: 32 }}>🪑</div>
          <p>Welcome,</p>
          <h2>{r.name}</h2>
          <div className="details">
            Table {r.table} | {r.from === r.to ? `Seat ${r.from}` : `Seats ${r.from}–${r.to}`}
          </div>
          <p>Enjoy the celebration!</p>
        </div>
      ))}
      {searched && !results.length && <div className="card">Name not found. Please ask the host.</div>}

      <details>
        <summary>Organiser: add a late RSVP</summary>
        <p className="row">
          <input placeholder="Family name" value={newName} onChange={e => setNewName(e.target.value)} />
          <input type="number" min="1" max="10" value={size} onChange={e => setSize(Number(e.target.value))} />
          <select value={need} onChange={e => setNeed(e.target.value)}>
            <option value="none">No special need</option>
            <option value="elder">Elder</option>
            <option value="wheelchair">Wheelchair</option>
          </select>
          <button onClick={addFamily}>Add</button>
        </p>
        <p>{message}</p>
      </details>
    </main>
  );
}