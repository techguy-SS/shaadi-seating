import { useEffect, useState } from 'react';
import { signOut } from 'aws-amplify/auth';
import { currentHost } from './aws';
import { makeTables } from './seat';
import { seatRows, seatText } from './rows';
import { TABLES, LATE_SEATS } from './config';
import { css } from './styles';
import Login from './Login';
import HostPanel from './HostPanel';

export default function App() {
  const [tables, setTables] = useState(() => makeTables(TABLES, LATE_SEATS));
  const [name, setName] = useState('');
  const [searched, setSearched] = useState('');
  const [host, setHost] = useState<string | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    currentHost().then(setHost).finally(() => setChecking(false));
  }, []);

  async function afterLogin() {
    setHost(await currentHost());
    setShowLogin(false);
  }

  async function logout() {
    await signOut();
    setHost(null);
    setShowLogin(false);
  }

  const results = seatRows(tables).filter(r => searched && r.family.id.toLowerCase().includes(searched));

  return (
    <main>
      <style>{css}</style>
      <div style={{ fontSize: 34 }}>🌹💍🌹</div>
      <h1>Wedding Seating Arrangement</h1>

      <div className="row">
        <input placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
        <button onClick={() => setSearched(name.trim().toLowerCase())}>🔍 Find My Seat</button>
      </div>
      {results.map(r => (
        <div className="card" key={r.family.key}>
          <p>Welcome,</p>
          <h2>{r.family.id} family</h2>
          <div className="details">Table {r.table} | {seatText(r)}</div>
        </div>
      ))}
      {searched && !results.length && <div className="card">Name not found. Please ask the host.</div>}

      {checking ? null : host ? (
        <>
          <div className="card row" style={{ justifyContent: 'space-between' }}>
            <span>Signed in as <b>{host}</b></span>
            <button className="ghost" onClick={logout}>Sign out</button>
          </div>
          <HostPanel tables={tables} setTables={setTables} />
        </>
      ) : showLogin ? (
        <Login onSignedIn={afterLogin} onCancel={() => setShowLogin(false)} />
      ) : (
        <p><button className="ghost" onClick={() => setShowLogin(true)}>🔐 Host login</button></p>
      )}
    </main>
  );
}
