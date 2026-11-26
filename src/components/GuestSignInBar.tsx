import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { signOut } from '../lib/auth';
import { SignInScreen } from './auth/SignInScreen';

// Small corner control: Sign in when signed out, Sign out when signed in.
// Learners can still use Day 1 and A1 without signing in (guest mode).
export function GuestSignInBar() {
  const [email, setEmail] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmail(session?.user.email ?? null);
      if (session) setOpen(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <>
      <div className="fixed top-3 right-3 z-50">
        {email ? (
          <button
            type="button"
            onClick={() => signOut()}
            className="rounded-full bg-white/90 dark:bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-slate-900 dark:text-white shadow"
          >
            Sign out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="rounded-full bg-[#335CFF] px-3 py-1.5 text-xs font-bold text-white shadow"
          >
            Sign in
          </button>
        )}
      </div>
      {open && !email && (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
          <SignInScreen onSignedIn={() => setOpen(false)} onContinueAsGuest={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
