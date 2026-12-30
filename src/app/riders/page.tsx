'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, ShieldAlert, ShieldCheck, ShieldBan, Plus, Check, X, Search } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { Rider } from '@/types/fleet';

export default function RidersPage() {
  const [riders, setRiders] = useState<Rider[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'blocked'>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ full_name: '', phone: '', email: '' });
  const [errorMsg, setErrorMsg] = useState('');

  const load = () => {
    apiFetch<Rider[]>('/riders/').then(setRiders).catch(() => setRiders([]));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiFetch('/riders/', { method: 'POST', body: JSON.stringify(form) });
      setForm({ full_name: '', phone: '', email: '' });
      setShowAdd(false);
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to create rider');
    }
  };

  const decideKyc = async (id: number, status: 'approved' | 'rejected') => {
    setErrorMsg('');
    try {
      await apiFetch(`/riders/${id}/kyc/`, { method: 'POST', body: JSON.stringify({ status }) });
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update KYC');
    }
  };

  const visible = riders.filter((r) => {
    if (filter === 'blocked' && !r.is_blocked) return false;
    if (filter !== 'all' && filter !== 'blocked' && r.kyc_status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        r.full_name.toLowerCase().includes(q) ||
        r.phone.toLowerCase().includes(q) ||
        (r.email || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          {[
            { id: 'all', label: `All Riders (${riders.length})`, icon: <Users size={15} /> },
            { id: 'pending', label: `Pending KYC (${riders.filter((r) => r.kyc_status === 'pending').length})`, icon: <ShieldAlert size={15} /> },
            { id: 'approved', label: 'Approved KYC', icon: <ShieldCheck size={15} /> },
            { id: 'blocked', label: `Blocked (${riders.filter((r) => r.is_blocked).length})`, icon: <ShieldBan size={15} /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id as typeof filter)}
              className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
                filter === t.id ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center px-4">
          <button
            type="button"
            onClick={() => setShowAdd((p) => !p)}
            className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
          >
            <Plus size={13} /> Add Rider
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="relative w-72">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search rider name, phone, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
            />
          </div>
        </div>
        {errorMsg && (
          <div className="mb-4 border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600">{errorMsg}</div>
        )}

        {showAdd && (
          <form onSubmit={handleCreate} className="mb-5 grid grid-cols-1 gap-3 border border-slate-200 bg-white p-4 sm:grid-cols-4">
            <input required placeholder="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <button type="submit" className="bg-emerald-500 px-4 py-2 text-xs font-bold text-white">Save Rider</button>
          </form>
        )}

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Total Riders</div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-900">{visible.length}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Pending KYC</div>
            <div className="mt-0.5 text-lg font-extrabold text-amber-600">{visible.filter((r) => r.kyc_status === 'pending').length}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Low / Negative Wallet</div>
            <div className="mt-0.5 text-lg font-extrabold text-rose-600">{visible.filter((r) => Number(r.wallet_balance) <= 0).length}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Blocked Riders</div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-700">{visible.filter((r) => r.is_blocked).length}</div>
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-bold">Rider</th>
                <th className="px-4 py-3 font-bold">Phone</th>
                <th className="px-4 py-3 font-bold">Wallet</th>
                <th className="px-4 py-3 font-bold">Deposit</th>
                <th className="px-4 py-3 font-bold">KYC Status</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-bold text-emerald-700">
                    <Link href={`/riders/${r.id}`} className="hover:underline">{r.full_name}</Link>
                    {r.is_blocked && (
                      <span className="ml-2 bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-700">Blocked</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{r.phone}</td>
                  <td className="px-4 py-3 font-bold tabular-nums text-emerald-600">₹{Number(r.wallet_balance).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-bold tabular-nums">₹{Number(r.security_deposit).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 uppercase">{r.kyc_status}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {r.kyc_status === 'pending' && (
                        <>
                          <button type="button" onClick={() => decideKyc(r.id, 'approved')} className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white">
                            <Check size={12} /> Approve
                          </button>
                          <button type="button" onClick={() => decideKyc(r.id, 'rejected')} className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
                            <X size={12} /> Reject
                          </button>
                        </>
                      )}
                      {r.phone && (
                        <a
                          href={`https://wa.me/${r.phone.replace(/\D/g, '')}?text=${encodeURIComponent(`Hi ${r.full_name}, friendly reminder from Rocket Rides regarding your EV rental account.`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                        >
                          WhatsApp
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
