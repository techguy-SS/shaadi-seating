import { useEffect, useMemo, useState } from 'react';
import { signOut } from 'aws-amplify/auth';
import { currentHost } from './aws';
import { apiConfigured, loadPlan, savePlan, searchSeat, type SeatMatch } from './api';
import { makeTables, type Table } from './seat';
import { seatRows, seatText } from './rows';
import { TABLES, LATE_SEATS } from './config';
import { css } from './theme';
import { Corner, Divider, Mandala, Mandap, Rings } from './ornaments';
import { Hall } from './Hall';
import Login from './Login';
import HostPanel from './HostPanel';

export default function App() {
  const [tables, setTables] = useState(() => makeTables(TABLES, LATE_SEATS));
  const [name, setName] = useState('');
  const [searched, setSearched] = useState('');
  const [matches, setMatches] = useState<SeatMatch[]>([]);
  const [searchError, setSearchError] = useState('');
  const [host, setHost] = useState<string | null>(null);
  const [view, setView] = useState<'home' | 'login'>('home');
  const [checking, setChecking] = useState(true);
  const [saveMsg, setSaveMsg] = useState('');

  // an empty hall with the same layout, so guests can see where their table is
  const hallShape = useMemo(() => makeTables(TABLES, LATE_SEATS), []);

  useEffect(() => {
    currentHost().then(setHost).finally(() => setChecking(false));
  }, []);

  // bring a guest's result into view after a search
  useEffect(() => {
    if (matches.length) document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [matches]);

  // after the host signs in, load the plan saved in the cloud
  useEffect(() => {
    if (!host || !apiConfigured) return;
    loadPlan()
      .then(saved => {
        if (saved) setTables(saved);
        setSaveMsg(saved ? 'Loaded the saved plan' : 'No saved plan yet. Upload a CSV to start.');
      })
      .catch(e => setSaveMsg(e.message));
  }, [host]);

  // every change the host makes is saved to AWS
  function updateTables(next: Table[]) {
    setTables(next);
    if (!apiConfigured) return;
    setSaveMsg('Saving…');
    savePlan(next)
      .then(() => setSaveMsg('Saved to AWS'))
      .catch(e => setSaveMsg(e.message));
  }

  async function afterLogin() {
    setHost(await currentHost());
    setView('home');
  }

  async function logout() {
    await signOut();
    setHost(null);
    setView('home');
    setSaveMsg('');
    setTables(makeTables(TABLES, LATE_SEATS)); // do not keep guest data in memory
  }

  async function find() {
    const q = name.trim().toLowerCase();
    setSearched(q);
    setSearchError('');
    if (q.length < 2) { setMatches([]); return; }
    if (!apiConfigured) {
      setMatches(seatRows(tables)
        .filter(r => r.family.id.toLowerCase().includes(q))
        .map(r => ({ family: r.family.id, table: r.table, from: r.from, to: r.to })));
      return;
    }
    try {
      setMatches(await searchSeat(q));
    } catch {
      setMatches([]);
      setSearchError('Could not reach the server. Please try again.');
    }
  }

  if (checking) return <style>{css}</style>;

  if (host) {
    return (
      <>
        <style>{css}</style>
        <div className="admin-bar">
          <div className="brand">
            <Rings size={54} color="#f1d58a" accent="#ffffff" />
            <h1 className="display">Shaadi Seating · Admin</h1>
          </div>
          <div className="who">
            <span>{host}{saveMsg && ` · ${saveMsg}`}</span>
            <button className="btn ghost small" onClick={logout}>Sign out</button>
          </div>
        </div>
        <HostPanel tables={tables} setTables={updateTables} />
      </>
    );
  }

  const focus = matches[0] ? { table: matches[0].table, from: matches[0].from, to: matches[0].to } : null;

  return (
    <>
      <style>{css}</style>
      <div className="hero">
        <Corner className="corner tl" />
        <Corner className="corner br" />
        {view === 'home' && <button className="link adminlink" onClick={() => setView('login')}>Admin</button>}

        <div className="hero-left">
          <Rings size={104} />
          <h1 className="display hero-title">Shaadi Seating<br />Arrangement</h1>
          <Divider>Find Your Seat with Ease</Divider>
          <p className="hi hero-hi">आपका स्वागत है</p>
          <Mandap className="hero-mandap" />
        </div>

        <div className="hero-right">
          {view === 'login' ? (
            <Login onSignedIn={afterLogin} onCancel={() => setView('home')} />
          ) : (
            <div className="card-gold">
              <div className="badge"><Mandala size={72} /></div>
              <h2 className="display">Find Your Seat</h2>
              <p className="sub"><span className="hi">आपकी सीट</span> · enter your name to see your table</p>
              <div className="stack">
                <label className="field">
                  <input placeholder="Your name or family name" value={name} onChange={e => setName(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') find(); }} />
                </label>
                <button className="btn wide" onClick={find}>Find My Seat</button>
              </div>
              {searchError && <p className="warn">{searchError}</p>}
              {searched && !matches.length && !searchError && (
                <p className="warn" style={{ textAlign: 'center' }}>
                  {searched.length < 2 ? 'Type at least 2 letters.' : 'Name not found. Please ask the host.'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {matches.length > 0 && view === 'home' && (
        <div className="results" id="results">
          {matches.map(m => (
            <div className="welcome" key={m.family}>
              <span className="hi" style={{ color: '#8a6410' }}>स्वागत है</span>
              <h3 className="display">{m.family} family</h3>
              <span className="seatline">Table {m.table} · {seatText(m)}</span>
            </div>
          ))}
          <div className="panel">
            <div className="sechead"><h2 className="display">Your table in the hall</h2></div>
            <Hall tables={hallShape} focus={focus} plain />
          </div>
        </div>
      )}
    </>
  );
}
