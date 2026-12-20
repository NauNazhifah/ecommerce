'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  LogIn,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { formatShortDateID } from '@/lib/format';
import type { AccountRole, DummyAccount } from '@/lib/types';
import { useAccounts } from './AccountProvider';
import { StoreFooter } from './StoreFooter';
import { StoreHeader } from './StoreHeader';

interface FormState {
  name: string;
  email: string;
  phone: string;
  role: AccountRole;
  password: string;
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  phone: '',
  role: 'customer',
  password: '',
};

export function AccountsCrudClient() {
  const {
    accounts,
    currentAccount,
    authReady,
    createAccount,
    updateAccount,
    deleteAccount,
    loginAs,
    logout,
    resetAccounts,
  } = useAccounts();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | AccountRole>('all');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredAccounts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (roleFilter !== 'all' && acc.role !== roleFilter) return false;
      if (!q) return true;
      return (
        acc.name.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q) ||
        acc.phone.toLowerCase().includes(q)
      );
    });
  }, [accounts, query, roleFilter]);

  const showFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  };

  const openEditModal = (account: DummyAccount) => {
    setModalMode('edit');
    setEditingId(account.id);
    setForm({
      name: account.name,
      email: account.email,
      phone: account.phone,
      role: account.role,
      password: '',
    });
    setFormError(null);
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingId(null);
    setFormError(null);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (modalMode === 'create') {
      const res = await createAccount({
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        password: form.password,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Gagal menambahkan akun.');
        return;
      }
      showFeedback('success', `Akun ${res.account?.name ?? ''} berhasil ditambahkan.`);
      closeModal();
      return;
    }

    if (modalMode === 'edit' && editingId) {
      const res = await updateAccount(editingId, {
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        password: form.password || undefined,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Gagal memperbarui akun.');
        return;
      }
      showFeedback('success', `Akun ${res.account?.name ?? ''} berhasil diperbarui.`);
      closeModal();
    }
  };

  const handleDelete = async (account: DummyAccount) => {
    const res = await deleteAccount(account.id);
    setConfirmDeleteId(null);
    if (!res.ok) {
      showFeedback('error', res.error ?? 'Gagal menghapus akun.');
      return;
    }
    showFeedback('success', `Akun ${account.name} berhasil dihapus.`);
  };

  const handleLoginAs = async (account: DummyAccount) => {
    const res = await loginAs(account.id);
    if (res.ok) {
      showFeedback('success', `Berhasil masuk sebagai ${account.name}.`);
    }
  };

  const handleReset = async () => {
    await resetAccounts();
    setConfirmDeleteId(null);
    showFeedback('success', 'Data akun dummy berhasil dikembalikan ke default.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      <StoreHeader activeNav="catalog" showSearch={false} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 flex flex-col gap-6">
        {/* Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Manajemen Akun Dummy
            </h1>
            <p className="text-body-md text-light-on-surface-variant">
              Fitur CRUD lengkap (Tambah, Lihat, Ubah, Hapus) yang dikelola oleh backend API Next.js (<span className="font-mono text-mono-sm">/api/accounts</span>) dan disimpan di server.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low px-4 py-2.5 rounded-DEFAULT text-label-md whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Reset Dummy</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-4 py-2.5 rounded-DEFAULT text-label-lg whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tambah Akun</span>
            </button>
          </div>
        </div>

        {/* Active Session Card */}
        <section
          aria-label="Status sesi login"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-5 flex flex-wrap items-center justify-between gap-4"
        >
          {!authReady ? (
            <p className="text-body-md text-light-on-surface-variant">
              Memeriksa sesi login...
            </p>
          ) : currentAccount ? (
            <>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-label-lg text-light-on-surface flex items-center gap-2">
                    <span>{currentAccount.name}</span>
                    <span
                      className={`text-label-md px-2 py-0.5 rounded-full ${
                        currentAccount.role === 'admin'
                          ? 'bg-light-tertiary text-light-on-tertiary'
                          : 'bg-light-surface-container-highest text-light-on-surface-variant'
                      }`}
                    >
                      {currentAccount.role === 'admin' ? 'Admin' : 'Customer'}
                    </span>
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant">
                    {currentAccount.email}
                    {currentAccount.phone ? ` · ${currentAccount.phone}` : ''}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(currentAccount)}
                  className="inline-flex items-center gap-1.5 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low px-3.5 py-2 rounded-DEFAULT text-label-md cursor-pointer"
                >
                  <Pencil className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Edit Profil</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    showFeedback('success', 'Anda telah keluar dari sesi akun.');
                  }}
                  className="inline-flex items-center gap-1.5 border border-light-outline-variant text-light-error hover:bg-light-error-container px-3.5 py-2 rounded-DEFAULT text-label-md cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Keluar</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-0.5">
                <p className="text-label-lg text-light-on-surface">
                  Belum ada akun yang sedang login
                </p>
                <p className="text-body-md text-light-on-surface-variant">
                  Masuk dengan akun yang ada, daftar akun baru, atau gunakan tombol &quot;Masuk&quot; pada tabel di bawah.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container px-4 py-2 rounded-DEFAULT text-label-md whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Masuk</span>
                </Link>
                <Link
                  href="/register"
                  className="inline-flex items-center gap-1.5 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low px-4 py-2 rounded-DEFAULT text-label-md whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Daftar</span>
                </Link>
              </div>
            </>
          )}
        </section>

        {/* Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`rounded-DEFAULT px-4 py-3 flex items-center justify-between gap-3 ${
              feedback.type === 'success'
                ? 'bg-success-container text-on-success-container'
                : 'bg-light-error-container text-light-on-error-container'
            }`}
          >
            <div className="flex items-center gap-2 text-body-md">
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Tutup notifikasi"
              className="p-1 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari nama, email, atau telepon..."
              aria-label="Cari akun"
              className="w-full rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-3 py-2 text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            {(['all', 'admin', 'customer'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3.5 py-1.5 rounded-full text-label-md border transition-colors cursor-pointer ${
                  roleFilter === r
                    ? 'bg-light-tertiary text-light-on-tertiary border-light-tertiary'
                    : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:text-light-on-surface'
                }`}
              >
                {r === 'all'
                  ? `Semua (${accounts.length})`
                  : r === 'admin'
                    ? 'Admin'
                    : 'Customer'}
              </button>
            ))}
          </div>
        </div>

        {/* CRUD Table */}
        <section
          aria-label="Daftar akun dummy"
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="px-5 py-3 text-label-md text-light-on-surface-variant font-semibold">
                    Nama
                  </th>
                  <th className="px-5 py-3 text-label-md text-light-on-surface-variant font-semibold">
                    Email
                  </th>
                  <th className="px-5 py-3 text-label-md text-light-on-surface-variant font-semibold">
                    Telepon
                  </th>
                  <th className="px-5 py-3 text-label-md text-light-on-surface-variant font-semibold">
                    Role
                  </th>
                  <th className="px-5 py-3 text-label-md text-light-on-surface-variant font-semibold">
                    Dibuat
                  </th>
                  <th className="px-5 py-3 text-label-md text-light-on-surface-variant font-semibold text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {!authReady ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-body-md text-light-on-surface-variant"
                    >
                      Memuat data akun...
                    </td>
                  </tr>
                ) : filteredAccounts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-body-md text-light-on-surface-variant"
                    >
                      Tidak ada akun yang cocok dengan pencarian atau filter.
                    </td>
                  </tr>
                ) : (
                  filteredAccounts.map((acc) => {
                    const isActive = currentAccount?.id === acc.id;
                    const confirmingDelete = confirmDeleteId === acc.id;

                    return (
                      <tr
                        key={acc.id}
                        className={
                          isActive
                            ? 'bg-light-surface-container-low/60'
                            : 'hover:bg-light-surface-container-low/40'
                        }
                      >
                        <td className="px-5 py-3.5 text-body-md text-light-on-surface whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{acc.name}</span>
                            {isActive && (
                              <span className="text-label-md px-2 py-0.5 rounded-full bg-success-container text-on-success-container">
                                Aktif
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                          {acc.email}
                        </td>
                        <td className="px-5 py-3.5 font-mono text-mono-sm text-light-on-surface-variant whitespace-nowrap">
                          {acc.phone || '-'}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span
                            className={`text-label-md px-2.5 py-0.5 rounded-full ${
                              acc.role === 'admin'
                                ? 'bg-light-tertiary text-light-on-tertiary'
                                : 'bg-light-surface-container-highest text-light-on-surface-variant'
                            }`}
                          >
                            {acc.role === 'admin' ? 'Admin' : 'Customer'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-body-md text-light-on-surface-variant whitespace-nowrap">
                          {formatShortDateID(acc.created_at)}
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {confirmingDelete ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(acc)}
                                  className="px-2.5 py-1.5 rounded-DEFAULT bg-light-error text-light-on-error text-label-md cursor-pointer"
                                >
                                  Konfirmasi Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-on-surface text-label-md cursor-pointer"
                                >
                                  Batal
                                </button>
                              </>
                            ) : (
                              <>
                                {!isActive && (
                                  <button
                                    type="button"
                                    onClick={() => handleLoginAs(acc)}
                                    title="Masuk sebagai akun ini"
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-primary hover:bg-light-surface-container-low text-label-md cursor-pointer"
                                  >
                                    <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Masuk</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openEditModal(acc)}
                                  aria-label={`Edit akun ${acc.name}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low text-label-md cursor-pointer"
                                >
                                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Edit</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(acc.id)}
                                  aria-label={`Hapus akun ${acc.name}`}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-DEFAULT border border-light-outline-variant text-light-error hover:bg-light-error-container text-label-md cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Hapus</span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* Create / Edit Modal */}
      {modalMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-modal-title"
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4"
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg max-w-md w-full p-6 flex flex-col gap-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2
                id="account-modal-title"
                className="font-headline text-headline-md text-light-on-surface"
              >
                {modalMode === 'create' ? 'Tambah Akun Baru' : 'Edit Akun'}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="p-1 text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="bg-light-error-container text-light-on-error-container rounded-DEFAULT px-3.5 py-2.5 flex items-center gap-2 text-body-md"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitForm} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="modal-name"
                  className="text-label-md text-light-on-surface"
                >
                  Nama Lengkap
                </label>
                <input
                  id="modal-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nama lengkap"
                  className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="modal-email"
                  className="text-label-md text-light-on-surface"
                >
                  Email
                </label>
                <input
                  id="modal-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="nama@lunaaudio.id"
                  className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="modal-phone"
                    className="text-label-md text-light-on-surface"
                  >
                    Telepon
                  </label>
                  <input
                    id="modal-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="0812-xxxx-xxxx"
                    className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="modal-role"
                    className="text-label-md text-light-on-surface"
                  >
                    Role
                  </label>
                  <select
                    id="modal-role"
                    value={form.role}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, role: e.target.value as AccountRole }))
                    }
                    className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                  >
                    <option value="customer">Customer</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="modal-password"
                  className="text-label-md text-light-on-surface"
                >
                  {modalMode === 'create'
                    ? 'Kata Sandi'
                    : 'Kata Sandi Baru (opsional)'}
                </label>
                <input
                  id="modal-password"
                  type="password"
                  required={modalMode === 'create'}
                  minLength={modalMode === 'create' ? 6 : undefined}
                  value={form.password}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, password: e.target.value }))
                  }
                  placeholder={
                    modalMode === 'create'
                      ? 'Minimal 6 karakter'
                      : 'Kosongkan jika tidak diubah'
                  }
                  className="rounded-DEFAULT border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-body-md text-light-on-surface focus:bg-light-surface-container-lowest focus:border-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-DEFAULT border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low text-label-md cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-DEFAULT bg-light-tertiary text-light-on-tertiary hover:bg-light-tertiary-container text-label-lg cursor-pointer"
                >
                  {modalMode === 'create' ? 'Simpan Akun' : 'Perbarui Akun'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <StoreFooter compact />
    </div>
  );
}
