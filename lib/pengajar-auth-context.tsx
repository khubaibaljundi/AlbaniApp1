'use client';

import {
  createContext, useCallback, useContext,
  useEffect, useState, type ReactNode,
} from 'react';

// ===== Types =====

export interface PengajarAccount {
  id: string;         // e.g. GR-005
  nama: string;
  email: string;
  passwordHash: string; // stored as plain text for demo
  staffId: string;    // same as id, links to stafData
}

interface PengajarAuthCtx {
  pengajar: PengajarAccount | null;
  isLoading: boolean;
  login: (acc: PengajarAccount) => void;
  logout: () => void;
  register: (acc: Omit<PengajarAccount, 'passwordHash'> & { password: string }) => { ok: boolean; error?: string };
  allAccounts: () => PengajarAccount[];
}

const Ctx = createContext<PengajarAuthCtx>({
  pengajar: null, isLoading: true,
  login: () => {}, logout: () => {},
  register: () => ({ ok: false }),
  allAccounts: () => [],
});

const ACCOUNTS_KEY = 'albaniapp_pengajar_accounts';
const SESSION_KEY  = 'albaniapp_pengajar_session';

export function PengajarAuthProvider({ children }: { children: ReactNode }) {
  const [pengajar, setPengajar] = useState<PengajarAccount | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const sess = localStorage.getItem(SESSION_KEY);
      if (sess) setPengajar(JSON.parse(sess));
    } catch { /* ignore */ }
    finally { setIsLoading(false); }
  }, []);

  const getAccounts = (): PengajarAccount[] => {
    try { return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]'); }
    catch { return []; }
  };

  const login = useCallback((acc: PengajarAccount) => {
    setPengajar(acc);
    localStorage.setItem(SESSION_KEY, JSON.stringify(acc));
  }, []);

  const logout = useCallback(() => {
    setPengajar(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  const register = useCallback((
    data: Omit<PengajarAccount, 'passwordHash'> & { password: string }
  ): { ok: boolean; error?: string } => {
    const accounts = getAccounts();
    if (accounts.find(a => a.email === data.email)) {
      return { ok: false, error: 'Email sudah terdaftar.' };
    }
    if (accounts.find(a => a.id === data.id)) {
      return { ok: false, error: 'ID Staf sudah digunakan.' };
    }
    const newAcc: PengajarAccount = {
      id: data.id, nama: data.nama, email: data.email,
      passwordHash: data.password, staffId: data.id,
    };
    accounts.push(newAcc);
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
    return { ok: true };
  }, []);

  const allAccounts = useCallback(() => getAccounts(), []);

  return (
    <Ctx.Provider value={{ pengajar, isLoading, login, logout, register, allAccounts }}>
      {children}
    </Ctx.Provider>
  );
}

export function usePengajarAuth() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePengajarAuth must be inside PengajarAuthProvider');
  return ctx;
}
