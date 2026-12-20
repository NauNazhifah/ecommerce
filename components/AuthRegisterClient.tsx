'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  AudioLines,
  Eye,
  EyeOff,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AccountRole } from '@/lib/types';
import { useAccounts } from './AccountProvider';

export function AuthRegisterClient() {
  const router = useRouter();
  const { authReady, register } = useAccounts();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<AccountRole>('customer');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    const res = await register({ name, email, phone, password, role });
    if (!res.ok) {
      setError(res.error ?? 'Gagal mendaftarkan akun.');
      setSubmitting(false);
      return;
    }
    router.push('/accounts');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-6 py-8 bg-light-surface">
      <header className="max-w-lg w-full mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary rounded-sm"
        >
          <span className="w-8 h-8 rounded-DEFAULT bg-light-tertiary text-light-on-tertiary inline-flex items-center justify-center shrink-0">
            <AudioLines className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-headline-md text-light-on-surface tracking-tight">
            LunaAudio
          </span>
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/accounts"
            className="hidden sm:inline-flex items-center gap-1.5 text-light-on-surface-variant hover:text-light-on-surface text-label-md whitespace-nowrap"
          >
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kelola Akun</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-light-primary hover:underline text-label-md whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Toko</span>
          </Link>
        </div>
      </header>

      <main className="max-w-lg w-full mx-auto my-auto py-8">
        <section
          aria-labelledby="register-heading"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
            <h1
              id="register-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance"
            >
              Daftar Akun Baru
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Buat akun baru melalui backend Next.js (<span className="font-mono text-mono-sm">/api/auth/register</span>) dengan penyimpanan database server lokal.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="bg-light-error-container text-light-on-error-container rounded-DEFAULT px-4 py-2.5 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-body-md">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-name"
                className="text-label-lg text-light-on-surface"
              >
                Nama Lengkap
              </label>
              <input
                id="register-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Rina Kusuma"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-email"
                className="text-label-lg text-light-on-surface"
              >
                Email
              </label>
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rina@lunaaudio.id"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-phone"
                  className="text-label-lg text-light-on-surface"
                >
                  Nomor Telepon
                </label>
                <input
                  id="register-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-role"
                  className="text-label-lg text-light-on-surface"
                >
                  Peran (Role)
                </label>
                <select
                  id="register-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as AccountRole)}
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                >
                  <option value="customer">Customer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-password"
                className="text-label-lg text-light-on-surface"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 pr-11 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                  }
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="register-confirm-password"
                className="text-label-lg text-light-on-surface"
              >
                Konfirmasi Kata Sandi
              </label>
              <input
                id="register-confirm-password"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi kata sandi"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <button
              type="submit"
              disabled={!authReady || submitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:opacity-60 px-6 py-3 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
            >
              <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{submitting ? 'Mendaftarkan...' : 'Daftar & Masuk'}</span>
            </button>
          </form>

          <p className="text-body-md text-light-on-surface-variant text-center pt-2 border-t border-light-outline-variant">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="text-light-primary font-medium hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </section>
      </main>

      <footer className="max-w-lg w-full mx-auto text-center">
        <p className="text-label-md text-light-on-surface-variant">
          © 2026 LunaAudio Indonesia — Dikelola oleh backend Next.js API.
        </p>
      </footer>
    </div>
  );
}
