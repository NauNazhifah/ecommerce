import type { Metadata } from 'next';
import { AccountsCrudClient } from '@/components/AccountsCrudClient';

export const metadata: Metadata = {
  title: 'Manajemen Akun Dummy (CRUD) — LunaAudio',
  description: 'Tambah, lihat, ubah, dan hapus data akun dummy untuk login dan register.',
};

export default function AccountsPage() {
  return <AccountsCrudClient />;
}
