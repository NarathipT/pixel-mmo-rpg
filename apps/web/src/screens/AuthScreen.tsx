import { FormEvent, useState } from 'react';

export type AuthSubmit = (input: { mode: 'register' | 'login'; username: string; password: string }) => void | Promise<void>;

export function AuthScreen({ onSubmit, authError }: { onSubmit: AuthSubmit; authError?: string | null }) {
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  function submit(event: FormEvent) {
    event.preventDefault();
    void onSubmit({ mode, username, password });
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel" aria-label="Account access">
        <div>
          <p className="ui-kicker">Pixel MMO RPG</p>
          <h1>Enter the frontier</h1>
          <p className="muted">Create a local account, build your first character, and step into the village.</p>
        </div>
        <div className="segmented" role="group" aria-label="Auth mode">
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>
            Register
          </button>
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>
            Login
          </button>
        </div>
        <form onSubmit={submit} className="stack-form">
          <label>
            Username
            <input aria-label="Username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" />
          </label>
          <label>
            Password
            <input aria-label="Password" value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} />
          </label>
          {authError ? <p className="error-text">{authError}</p> : null}
          <button className="primary-button" type="submit">
            {mode === 'register' ? 'Register' : 'Login'}
          </button>
        </form>
      </section>
    </main>
  );
}