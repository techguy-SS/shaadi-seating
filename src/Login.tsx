import { useState, type FormEvent } from 'react';
import { signIn, confirmSignIn } from 'aws-amplify/auth';
import { loginConfigured } from './aws';

type Props = { onSignedIn: () => void; onCancel: () => void };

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
        setNeedNewPassword(true); // first login: host must choose a new password
      } else {
        setError(`An extra sign-in step is required (${result.nextStep.signInStep}). Turn MFA off in the Cognito user pool.`);
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'UserAlreadyAuthenticatedException') {
        onSignedIn();
      } else {
        setError(err instanceof Error ? err.message : 'Sign-in failed. Try again.');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card login">
      <h2>🔐 Host login</h2>
      {!loginConfigured && (
        <p className="warn">Login is not set up yet. Paste your Cognito IDs into src/aws.ts.</p>
      )}
      <form onSubmit={submit}>
        {needNewPassword ? (
          <>
            <p>First login: choose a new password.</p>
            <input type="password" placeholder="New password" autoComplete="new-password"
              value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          </>
        ) : (
          <>
            <input type="email" placeholder="Host email" autoComplete="username"
              value={email} onChange={e => setEmail(e.target.value)} />
            <input type="password" placeholder="Password" autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)} />
          </>
        )}
        {error && <p className="warn">⚠️ {error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Signing in…' : needNewPassword ? 'Save password' : 'Sign in'}</button>
        <button type="button" className="ghost" onClick={onCancel}>← Back to guest view</button>
      </form>
    </div>
  );
}
