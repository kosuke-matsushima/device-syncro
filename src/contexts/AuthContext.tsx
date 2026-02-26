'use client';

import {
  GoogleAuthProvider,
  User,
  browserLocalPersistence,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut as firebaseSignOut
} from 'firebase/auth';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { auth } from '@/lib/firebase';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    const configure = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch {
        if (mounted) {
          setError('セッション永続化の設定に失敗しました。');
        }
      }

      return onAuthStateChanged(auth, (nextUser) => {
        if (!mounted) {
          return;
        }
        setUser(nextUser);
        setLoading(false);
      });
    };

    let unsubscribe: (() => void) | undefined;

    void configure().then((cleanup) => {
      unsubscribe = cleanup;
    });

    return () => {
      mounted = false;
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  useEffect(() => {
    void getRedirectResult(auth).catch(() => {
      // redirect result error is non-critical
    });
  }, []);

  const isMobile = () =>
    typeof window !== 'undefined' && /iPhone|iPad|Android/i.test(navigator.userAgent);

  const signInWithGoogle = async () => {
    setError(null);
    const provider = new GoogleAuthProvider();
    try {
      if (isMobile()) {
        await signInWithRedirect(auth, provider);
      } else {
        await signInWithPopup(auth, provider);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code ?? 'unknown';
      const message = (err as { message?: string })?.message ?? '';
      setError(`Google ログインに失敗しました。[${code}] ${message}`);
      throw err;
    }
  };

  const signOut = async () => {
    setError(null);
    try {
      await firebaseSignOut(auth);
    } catch {
      setError('ログアウトに失敗しました。');
      throw new Error('Sign out failed');
    }
  };

  const value = useMemo(
    () => ({
      user,
      loading,
      error,
      signInWithGoogle,
      signOut
    }),
    [error, loading, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return context;
}
