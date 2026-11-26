import { supabase } from './supabase';

// Where the confirmation email sends the user. Set VITE_AUTH_REDIRECT_URL in .env.local.
export const AUTH_REDIRECT_URL = (import.meta.env.VITE_AUTH_REDIRECT_URL as string | undefined) || undefined;

export async function signUpWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: AUTH_REDIRECT_URL },
  });
  if (error) throw error;
  return data;
}

export async function resendConfirmation(email: string) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: AUTH_REDIRECT_URL },
  });
  if (error) throw error;
}

export async function signInWithEmail(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

// Turns technical auth errors into plain messages for learners.
export function friendlyAuthError(message?: string): string {
  const m = (message ?? '').toLowerCase();
  if (m.includes('invalid login credentials')) return 'Email or password is not correct. Please try again.';
  if (m.includes('user already registered')) return 'This email already has an account. Please sign in instead.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox and spam folder, or resend the email below.';
  if (m.includes('password should be at least')) return 'Your password must be at least 8 characters.';
  if (m.includes('invalid email')) return 'Please enter a valid email address.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many emails or attempts. Please wait a few minutes and try again.';
  return 'Something went wrong. Please check your connection and try again.';
}
