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
  LogIn,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAccounts } from './AccountProvider';

export function AuthLoginClient() {
  const router = useRouter();
  const { accounts, currentAccount, authReady, login, logout } = useAccounts();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res = await login(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Gagal masuk.');
      setSubmitting(false);
      return;
    }
    router.push('/accounts');
  };

  const handleFillDummy = (dummyEmail: string) => {
    setEmail(dummyEmail);
    setPassword('password123');
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between px-6 py-8 bg-light-surface">
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between">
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

      <main className="max-w-4xl w-full mx-auto my-auto py-8 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        <section
          aria-labelledby="login-heading"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-8 flex flex-col gap-6"
        >
          <div className="flex flex-col gap-1 pb-4 border-b border-light-outline-variant">
            <h1
              id="login-heading"
              className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface text-balance"
            >
              Masuk Akun
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Masuk menggunakan backend API Next.js (<span className="font-mono text-mono-sm">/api/auth/login</span>) dengan sesi cookie HttpOnly.
            </p>
          </div>

          {authReady && currentAccount && (
            <div className="bg-success-container text-on-success-container rounded-DEFAULT px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-body-md">
                <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Saat ini masuk sebagai <strong>{currentAccount.name}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  href="/accounts"
                  className="text-label-md underline whitespace-nowrap"
                >
                  Lihat Akun
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="text-label-md underline whitespace-nowrap cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            </div>
          )}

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
                htmlFor="login-email"
                className="text-label-lg text-light-on-surface"
              >
                Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@lunaaudio.id"
                className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="login-password"
                className="text-label-lg text-light-on-surface"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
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
              className="mt-2 w-full inline-flex items-center justify-center gap-2 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container disabled:opacity-60 px-6 py-3 rounded-DEFAULT text-label-lg transition-colors duration-150 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{submitting ? 'Memverifikasi...' : 'Masuk'}</span>
            </button>
          </form>

          <p className="text-body-md text-light-on-surface-variant text-center pt-2 border-t border-light-outline-variant">
            Belum punya akun?{' '}
            <Link
              href="/register"
              className="text-light-primary font-medium hover:underline"
            >
              Daftar sekarang
            </Link>
          </p>
        </section>

        <aside
          aria-labelledby="dummy-accounts-heading"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <h2
              id="dummy-accounts-heading"
              className="font-headline text-headline-md text-light-on-surface"
            >
              Akun Dummy Tersedia
            </h2>
            <p className="text-body-md text-light-on-surface-variant">
              Klik salah satu akun di bawah untuk mengisi form login secara otomatis.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 max-h-96 overflow-y-auto pr-1">
            {!authReady ? (
              <p className="text-body-md text-light-on-surface-variant py-4">
                Memuat daftar akun dummy...
              </p>
            ) : accounts.length === 0 ? (
              <p className="text-body-md text-light-on-surface-variant py-4">
                Belum ada akun tersimpan. Silakan{' '}
                <Link href="/register" className="text-light-primary underline">
                  daftar akun baru
                </Link>{' '}
                atau reset data di halaman{' '}
                <Link href="/accounts" className="text-light-primary underline">
                  Kelola Akun
                </Link>
                .
              </p>
            ) : (
              accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="bg-light-surface-container-low border border-light-outline-variant rounded-DEFAULT p-3.5 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-label-lg text-light-on-surface truncate">
                        {acc.name}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                        {acc.email}
                      </p>
                    </div>
                    <span
                      className={`text-label-md px-2 py-0.5 rounded-full shrink-0 ${
                        acc.role === 'admin'
                          ? 'bg-light-tertiary text-light-on-tertiary'
                          : 'bg-light-surface-container-highest text-light-on-surface-variant'
                      }`}
                    >
                      {acc.role === 'admin' ? 'Admin' : 'Customer'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant">
                      Sandi default: password123
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFillDummy(acc.email)}
                      className="text-label-md text-light-primary hover:underline whitespace-nowrap cursor-pointer"
                    >
                      Isi Akun
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <Link
            href="/accounts"
            className="w-full inline-flex items-center justify-center gap-2 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low px-4 py-2.5 rounded-DEFAULT text-label-md transition-colors duration-150"
          >
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Buka Halaman CRUD Akun</span>
          </Link>
        </aside>
      </main>

      <footer className="max-w-4xl w-full mx-auto text-center">
        <p className="text-label-md text-light-on-surface-variant">
          © 2026 LunaAudio Indonesia — Dikelola oleh backend Next.js API.
        </p>
      </footer>
    </div>
  );
}
