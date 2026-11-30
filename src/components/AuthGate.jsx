import { useEffect, useState } from 'react';
import { authConfigured, normalizePhone, supabase } from '../lib/auth.js';

const authRedirectUrl = import.meta.env.VITE_AUTH_REDIRECT_URL
  || (window.location.hostname.endsWith('vercel.app')
    ? 'https://ha-gamma-eight.vercel.app'
    : window.location.origin);

function friendlyAuthError(failure, method) {
  const message = failure?.message || '';
  if (method === 'phone' && /unsupported phone provider|phone provider/i.test(message)) {
    return 'Mobile OTP is not enabled yet. The app owner must connect an SMS provider (such as Twilio) in Supabase Authentication → Providers. Email OTP and Guest access are available now.';
  }
  return message || 'Could not send code. Please try again.';
}

export default function AuthGate({ children }) {
  const [identity, setIdentity] = useState(null);
  const [loading, setLoading] = useState(authConfigured);
  const [method, setMethod] = useState('email');
  const [address, setAddress] = useState('');
  const [token, setToken] = useState('');
  const [sentTo, setSentTo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (!supabase) return;
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) { if (data.user) setIdentity(data.user); setLoading(false); }
    }).catch(() => { if (alive) setLoading(false); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session?.user) setIdentity(session.user);
      if (event === 'SIGNED_OUT') setIdentity(null);
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function send(event) {
    event.preventDefault();
    if (!supabase || busy || cooldown) return;
    const target = method === 'phone' ? normalizePhone(address) : address.trim();
    if (method === 'phone' && !/^\+[1-9]\d{7,14}$/.test(target)) { setError('Enter a valid mobile number with country code, such as +91 followed by 10 digits.'); return; }
    setBusy(true); setError('');
    try {
      const { error: failure } = await supabase.auth.signInWithOtp(method === 'email'
        ? { email: target, options: { shouldCreateUser: true, emailRedirectTo: authRedirectUrl } }
        : { phone: target, options: { shouldCreateUser: true, channel: 'sms' } });
      if (failure) throw failure;
      setSentTo({ method, target }); setCooldown(60);
    } catch (failure) { setError(friendlyAuthError(failure, method)); }
    finally { setBusy(false); }
  }

  async function verify(event) {
    event.preventDefault();
    if (!supabase || !sentTo || busy) return;
    setBusy(true); setError('');
    try {
      const { data, error: failure } = await supabase.auth.verifyOtp({
        [sentTo.method]: sentTo.target, token: token.trim(), type: sentTo.method === 'phone' ? 'sms' : 'email',
      });
      if (failure) throw failure;
      if (!data.session?.user) throw new Error('Verification did not create a session.');
      setIdentity(data.session.user);
    } catch (failure) { setError(failure.message || 'Verification failed.'); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (identity?.id !== 'guest' && supabase) {
      const { error: failure } = await supabase.auth.signOut();
      if (failure) { setError(failure.message); return; }
    }
    setIdentity(null); setSentTo(null); setToken(''); setError('');
  }

  if (loading) return <main className="app auth-screen"><p>Restoring your session…</p></main>;
  if (identity) return children({ identity, onLogout: logout });
  return <main className="app auth-screen">
    <div className="brand-mark">ह</div><p className="eyebrow">HISAABSAKHI</p><h1>Your diary.<br />Your own space.</h1><p className="muted">Sign in with a verified email or mobile number, or try the app as a guest.</p>
    <div className="auth-tabs"><button aria-pressed={method === 'email'} onClick={() => { setMethod('email'); setSentTo(null); setAddress(''); setError(''); }}>✉ Email</button><button aria-pressed={method === 'phone'} onClick={() => { setMethod('phone'); setSentTo(null); setAddress(''); setError(''); }}>☎ Mobile</button></div>
    {!authConfigured && <p className="notice">Verified login is not connected yet. Guest access is ready. The app owner needs to finish Supabase email and SMS setup.</p>}
    {error && <p role="alert" className="error">{error}</p>}
    <form onSubmit={sentTo ? verify : send}>
      {sentTo ? <><p>{method === 'email' ? 'Open the verification link in your email, or enter the code if your email contains one.' : 'Enter the SMS code sent to'} <strong>{sentTo.target}</strong>.</p><label>{method === 'email' ? 'Verification code (optional)' : 'SMS verification code'}<input value={token} onChange={event => setToken(event.target.value)} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,8}" required /></label></> : <label>{method === 'email' ? 'Email address' : 'Mobile number'}<input type={method === 'email' ? 'email' : 'tel'} value={address} onChange={event => setAddress(event.target.value)} autoComplete={method === 'email' ? 'email' : 'tel'} placeholder={method === 'email' ? 'you@example.com' : '+91 98765 43210'} required /></label>}
      <button className="primary wide" disabled={!authConfigured || busy || (!sentTo && cooldown > 0)}>{busy ? 'Please wait…' : sentTo ? 'Verify and sign in' : cooldown ? `Wait ${cooldown}s` : method === 'email' ? 'Send verification email' : 'Send SMS code'}</button>
    </form>
    {sentTo && <button className="text-button" onClick={() => { setSentTo(null); setToken(''); }}>Change address / send a new code</button>}
    <div className="auth-divider">or</div><button className="secondary wide" onClick={() => setIdentity({ id: 'guest', guest: true })}>Continue as guest</button><p className="small muted">Guest records stay in this browser. Signing in does not automatically move guest records into an account.</p>
  </main>;
}
