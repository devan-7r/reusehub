import { createContext, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const DEMO_USER_KEY = 'reusehub_demo_user';
const DEMO_ACCOUNTS_KEY = 'reusehub_demo_accounts';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    if (isSupabaseConfigured && supabase) {
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!mounted) return;
          setUser(data?.session?.user ?? null);
          setLoading(false);
        })
        .catch(() => {
          if (mounted) setLoading(false);
        });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null);
        }
      });

      return () => {
        mounted = false;
        subscription.unsubscribe();
      };
    }

    // Clearly labelled Demo / Development mode when Supabase credentials are not set
    try {
      const saved = localStorage.getItem(DEMO_USER_KEY);
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      // ignore storage errors
    }
    setLoading(false);
    return () => {
      mounted = false;
    };
  }, []);

  async function signUp({ fullName, email, password }) {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });
      if (error) throw new Error(error.message);
      const needsEmailConfirm = !data.session;
      return { user: data.user, needsEmailConfirm, isDemo: false };
    }

    // Development / Demo mode local registration
    const accounts = JSON.parse(localStorage.getItem(DEMO_ACCOUNTS_KEY) || '[]');
    if (accounts.some((acc) => acc.email === cleanEmail)) {
      throw new Error('A demo account with this email already exists. Please sign in.');
    }
    const newUser = {
      id: `demo-${Date.now()}`,
      email: cleanEmail,
      isDemo: true,
      user_metadata: { full_name: cleanName },
    };
    accounts.push({ ...newUser, password });
    localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(newUser));
    setUser(newUser);
    return { user: newUser, needsEmailConfirm: false, isDemo: true };
  }

  async function signIn({ email, password }) {
    const cleanEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) throw new Error(error.message);
      setUser(data.user);
      return { user: data.user, isDemo: false };
    }

    // Development / Demo mode login
    const accounts = JSON.parse(localStorage.getItem(DEMO_ACCOUNTS_KEY) || '[]');
    const match = accounts.find((acc) => acc.email === cleanEmail);
    if (match) {
      if (match.password !== password) {
        throw new Error('Incorrect password for this demo account.');
      }
      const sessionUser = {
        id: match.id,
        email: match.email,
        isDemo: true,
        user_metadata: match.user_metadata,
      };
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      return { user: sessionUser, isDemo: true };
    }

    throw new Error(
      'No demo account found for that email. Create a new account or click "Continue in Demo Mode".'
    );
  }

  function signInDemoGuest() {
    const demoUser = {
      id: 'demo-guest',
      email: 'demo@reusehub.local',
      isDemo: true,
      user_metadata: { full_name: 'Eco Explorer (Demo)' },
    };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    return demoUser;
  }

  async function resetPassword(email) {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/auth`,
      });
      if (error) throw new Error(error.message);
      return {
        message: `Password reset link sent to ${cleanEmail}. Check your inbox.`,
      };
    }

    return {
      message:
        'Demo Mode active: Supabase email reset is unavailable without Supabase credentials. You can create a new demo account or use Continue in Demo Mode.',
    };
  }

  async function signOut() {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(DEMO_USER_KEY);
    setUser(null);
  }

  const displayName =
    user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Eco Maker';

  return (
    <AuthContext.Provider
      value={{
        user,
        displayName,
        loading,
        isSupabaseConfigured,
        isDemoMode: !isSupabaseConfigured || Boolean(user?.isDemo),
        signUp,
        signIn,
        signInDemoGuest,
        resetPassword,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
