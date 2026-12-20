import type { Metadata } from 'next';
import { AuthLoginClient } from '@/components/AuthLoginClient';

export const metadata: Metadata = {
  title: 'Masuk Akun — LunaAudio',
  description: 'Masuk menggunakan akun dummy LunaAudio.',
};

export default function LoginPage() {
  return <AuthLoginClient />;
}
