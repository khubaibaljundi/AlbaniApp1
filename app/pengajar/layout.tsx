import type { ReactNode } from 'react';
import { PengajarAuthProvider } from '@/lib/pengajar-auth-context';

export const metadata = {
  title: "Portal Pengajar — AlbaniApp",
  description: "Akses jadwal dan jurnal kelas untuk pengajar Ma'had Imam Al-Albani.",
};

export default function PengajarLayout({ children }: { children: ReactNode }) {
  return (
    <PengajarAuthProvider>
      {children}
    </PengajarAuthProvider>
  );
}
