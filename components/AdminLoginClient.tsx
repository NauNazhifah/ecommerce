'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  AudioLines,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { useAccounts } from './AccountProvider';

export function AdminLoginClient() {
  const router = useRouter();
  const { authReady, currentAccount, isAdmin, login } = useAccounts();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authReady && currentAccount && isAdmin) {
      router.replace('/admin/dashboard');
    }
  }, [authReady, currentAccount, isAdmin, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const res = await login(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Gagal masuk ke portal admin.');
      setSubmitting(false);
      return;
    }

    if (res.account?.role !== 'admin') {
      setError(
        `Akun ${res.account?.email ?? ''} tidak memiliki peran Administrator.`
      );
      setSubmitting(false);
      return;
    }

    router.push('/admin/dashboard');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@lunaaudio.id');
    setPassword('password123');
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-6 py-8">
      <header className="max-w-md w-full mx-auto flex items-center justify-between">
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
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-light-primary hover:underline text-label-md whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Kembali ke Toko</span>
        </Link>
      </header>

      <main className="max-w-md w-full mx-auto my-auto py-8">
        <section
          aria-labelledby="admin-login-heading"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
            <h1
              id="admin-login-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance"
            >
              Masuk Portal Admin
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Autentikasi administrator dikelola langsung oleh backend Next.js API menggunakan email dan kata sandi.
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
                htmlFor="admin-email"
                className="text-label-lg text-light-on-surface"
              >
                Email Admin
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lunaaudio.id"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="text-label-lg text-light-on-surface"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi admin"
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

            <button
              type="submit"
              disabled={!authReady || submitting}
              className="mt-1 w-full inline-flex items-center justify-center gap-2.5 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:opacity-70 px-6 py-3 rounded-DEFAULT text-label-lg transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-tertiary cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{submitting ? 'Memverifikasi...' : 'Masuk Portal Admin'}</span>
            </button>
          </form>

          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT p-4 flex flex-col gap-2">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="w-4 h-4 text-light-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-body-md text-light-on-surface-variant flex-1">
                Akun admin default:{' '}
                <span className="font-mono text-mono-sm text-light-on-surface">
                  admin@lunaaudio.id
                </span>{' '}
                / sandi{' '}
                <span className="font-mono text-mono-sm text-light-on-surface">
                  password123
                </span>
                .
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <Link
                href="/accounts"
                className="text-label-md text-light-on-surface-variant hover:underline"
              >
                Kelola Akun (CRUD)
              </Link>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="text-label-md text-light-primary hover:underline cursor-pointer"
              >
                Isi Akun Admin
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="max-w-md w-full mx-auto text-center">
        <p className="text-label-md text-light-on-surface-variant">
          © 2026 LunaAudio Indonesia — Portal Administrator (Next.js Backend).
        </p>
      </footer>
    </div>
  );
}
