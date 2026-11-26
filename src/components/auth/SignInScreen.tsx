import { useState, type FormEvent } from 'react';
import { signInWithEmail, signUpWithEmail, resendConfirmation, friendlyAuthError } from '../../lib/auth';

type Mode = 'signin' | 'signup';

interface SignInScreenProps {
  onSignedIn?: () => void;
  onContinueAsGuest?: () => void; // Only shown if guest mode is enabled
}

export function SignInScreen({ onSignedIn, onContinueAsGuest }: SignInScreenProps) {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'signup') {
        await signUpWithEmail(email.trim(), password);
        setInfo('Account created. Open your email and tap the confirmation link. If it does not arrive, use Resend email.');
        setNeedsConfirm(true);
        setMode('signin');
        setPassword('');
      } else {
        await signInWithEmail(email.trim(), password);
        onSignedIn?.();
      }
    } catch (err) {
      const msg = friendlyAuthError((err as Error)?.message);
      setError(msg);
      if (msg.toLowerCase().includes('confirm')) setNeedsConfirm(true);
    } finally {
      setBusy(false);
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setError('Enter your email above first, then tap Resend email.');
      return;
    }
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await resendConfirmation(email.trim());
      setInfo('A new confirmation email is on its way. Check your inbox and spam folder.');
    } catch (err) {
      setError(friendlyAuthError((err as Error)?.message));
    } finally {
      setBusy(false);
    }
  }

  const isSignup = mode === 'signup';

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-950 text-white">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-black text-center">Curiosity English Academy</h1>
          <p className="text-sm text-slate-300">
            {isSignup ? 'Create your account to save your progress.' : 'Sign in to continue your course.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-sm font-bold">Email</span>
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-slate-900"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-sm font-bold">Password</span>
            <input
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl px-4 py-3 text-slate-900"
            />
            {isSignup && <span className="text-xs text-slate-400">At least 8 characters.</span>}
          </label>

          {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
          {info && <p role="status" className="text-sm text-emerald-300">{info}</p>}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-xl bg-emerald-500 py-3 font-black text-slate-950 disabled:opacity-60"
          >
            {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Sign in'}
          </button>
        </form>

        {needsConfirm && (
          <button
            type="button"
            onClick={handleResend}
            disabled={busy}
            className="w-full rounded-xl border border-emerald-400 py-3 font-bold text-emerald-300 disabled:opacity-60"
          >
            Resend confirmation email
          </button>
        )}

        <div className="text-center text-sm space-y-3">
          <button
            type="button"
            onClick={() => {
              setMode(isSignup ? 'signin' : 'signup');
              setError(null);
              setInfo(null);
            }}
            className="underline text-slate-200"
          >
            {isSignup ? 'Already have an account? Sign in' : 'New here? Create an account'}
          </button>

          {onContinueAsGuest && (
            <div>
              <button type="button" onClick={onContinueAsGuest} className="underline text-slate-400">
                Continue as guest
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

