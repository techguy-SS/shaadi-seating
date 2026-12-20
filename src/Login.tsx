import { useState, type FormEvent } from 'react';
import { signIn, confirmSignIn } from 'aws-amplify/auth';
import { loginConfigured } from './aws';
import { Mandala } from './ornaments';

type Props = { onSignedIn: () => void; onCancel: () => void };

const Person = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
  </svg>
);
const Lock = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

export default function Login({ onSignedIn, onCancel }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [needNewPassword, setNeedNewPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = needNewPassword
        ? await confirmSignIn({ challengeResponse: newPassword })
        : await signIn({ username: email.trim(), password });
      if (result.isSignedIn) {
        onSignedIn();
      } else if (result.nextStep.signInStep === 'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED') {
        setNeedNewPassword(true); // first login: the host chooses a new password
      } else {
        setError(`An extra sign-in step is required (${result.nextStep.signInStep}). Turn MFA off in the Cognito user pool.`);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'UserAlreadyAuthenticatedException') onSignedIn();
      else setError(err instanceof Error ? err.message : 'Sign-in failed. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card-gold">
      <div className="badge"><Mandala size={72} /></div>
      <h2 className="display">Admin Login</h2>
      <p className="sub">Manage Seating Arrangements</p>
      {!loginConfigured && <p className="warn">Login is not set up yet. Paste your Cognito IDs into src/aws.ts.</p>}
      <form className="stack" onSubmit={submit}>
        {needNewPassword ? (
          <>
            <p className="sub" style={{ margin: 0 }}>First login: choose a new password.</p>
            <label className="field"><Lock />
              <input type="password" placeholder="New password" autoComplete="new-password"
                value={newPassword} onChange={e => setNewPassword(e.target.value)} />
            </label>
          </>
        ) : (
          <>
            <label className="field"><Person />
              <input type="email" placeholder="Email address" autoComplete="username"
                value={email} onChange={e => setEmail(e.target.value)} />
            </label>
            <label className="field"><Lock />
              <input type="password" placeholder="Password" autoComplete="current-password"
                value={password} onChange={e => setPassword(e.target.value)} />
            </label>
          </>
        )}
        {error && <p className="warn">{error}</p>}
        <button type="submit" className="btn wide" disabled={busy}>
          {busy ? 'Please wait…' : needNewPassword ? 'Save password' : 'Login'}
        </button>
      </form>
      <div className="rule"><i /></div>
      <button type="button" className="link" onClick={onCancel}>← Back to Home</button>
    </div>
  );
}
