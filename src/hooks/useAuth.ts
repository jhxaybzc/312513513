'use client';

import { useState, useEffect, useCallback } from 'react';
import { account } from '@/lib/appwrite';
import { UserProfile } from '@/types';
import { Models } from 'appwrite';

export function useAuth() {
  const [user, setUser] = useState<Models.User<Models.Preferences> | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const u = await account.get();
      setUser(u);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const signIn = async (email: string, password: string) => {
    await account.createEmailPasswordSession(email, password);
    await fetchUser();
  };

  const signUp = async (email: string, password: string, name: string) => {
    await account.create('unique()', email, password, name);
    await signIn(email, password);
  };

  const signOut = async () => {
    await account.deleteSession('current');
    setUser(null);
  };

  const signInWithGoogle = async () => {
    account.createOAuth2Session('google', `${window.location.origin}/play`, `${window.location.origin}`);
  };

  return { user, loading, signIn, signUp, signOut, signInWithGoogle, refetch: fetchUser };
}
