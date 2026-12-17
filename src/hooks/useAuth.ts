import type { User } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase';

export interface AuthState {
  readonly user: User | null;
  readonly isConfigured: boolean;
  readonly isLoading: boolean;
  readonly authMessage: string | null;
  readonly signInWithMagicLink: (email: string) => Promise<void>;
  readonly signOut: () => Promise<void>;
  readonly clearMessage: () => void;
}

export function useAuth(): AuthState {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(configured);
  const [authMessage, setAuthMessage] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!client) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    client.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }
      setUser(data.session?.user ?? null);
      setIsLoading(false);
    });

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      isMounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signInWithMagicLink = useCallback(async (email: string): Promise<void> => {
    const client = getSupabaseClient();
    if (!client) {
      setAuthMessage('Supabase 환경 변수가 설정되지 않아 로컬 모드로 동작 중입니다.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setAuthMessage('이메일 주소를 입력해 주세요.');
      return;
    }

    const { error } = await client.auth.signInWithOtp({
      email: trimmedEmail,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });

    if (error) {
      setAuthMessage(`로그인 링크 발송 실패: ${error.message}`);
      return;
    }

    setAuthMessage('이메일로 로그인 링크를 보냈습니다. 메일함을 확인해 주세요.');
  }, []);

  const signOut = useCallback(async (): Promise<void> => {
    const client = getSupabaseClient();
    if (!client) {
      return;
    }
    await client.auth.signOut();
    setAuthMessage('로그아웃되었습니다.');
  }, []);

  const clearMessage = useCallback((): void => {
    setAuthMessage(null);
  }, []);

  return {
    user,
    isConfigured: configured,
    isLoading,
    authMessage,
    signInWithMagicLink,
    signOut,
    clearMessage,
  };
}
