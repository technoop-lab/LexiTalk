import { App } from '@capacitor/app';
import { supabase } from './supabase';

// Handles the confirmation link when it returns to the app through the web page
// (https://curiosityenglishacademy.com/email-confirmed/). The page forwards the
// details as a query string; tokens in a hash are also accepted.
export function startAuthDeepLinkListener() {
  App.addListener('appUrlOpen', async ({ url }) => {
    if (!url.startsWith('com.curiosity.english://auth-callback')) return;

    const parsed = new URL(url);
    const code = parsed.searchParams.get('code');
    if (code) {
      await supabase.auth.exchangeCodeForSession(code);
      return;
    }

    const fromHash = new URLSearchParams(parsed.hash.replace(/^#/, ''));
    const access_token = parsed.searchParams.get('access_token') ?? fromHash.get('access_token');
    const refresh_token = parsed.searchParams.get('refresh_token') ?? fromHash.get('refresh_token');
    if (access_token && refresh_token) {
      await supabase.auth.setSession({ access_token, refresh_token });
    }
  });
}
