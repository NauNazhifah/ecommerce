import type { Metadata } from 'next';
import { AuthRegisterClient } from '@/components/AuthRegisterClient';

export const metadata: Metadata = {
  title: 'Daftar Akun — LunaAudio',
  description: 'Daftarkan akun dummy baru untuk LunaAudio.',
};

export default function RegisterPage() {
  return <AuthRegisterClient />;
}
