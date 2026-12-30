'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Shield, MapPin, Phone, Mail, Trash2, Edit2, X, Check, ExternalLink, Copy } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { StaffMember, Stand } from '@/types/fleet';

const ROLES = [
  { id: 'manager', label: 'Manager' },
  { id: 'ops_manager', label: 'Ops Manager' },
  { id: 'technician', label: 'Technician' },
] as const;

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [stands, setStands] = useState<Stand[]>([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    email: '',
    username: '',
    password: '',
    role: 'manager' as 'manager' | 'ops_manager' | 'technician',
    assigned_stands: [] as number[],
  });

  const loadAll = () => {
    Promise.all([
      apiFetch<StaffMember[]>('/staff/').catch(() => []),
      apiFetch<Stand[]>('/stands/').catch(() => []),
    ]).then(([st, std]) => {
      setStaff(st);
      setStands(std);
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleStand = (id: number) => {
    setForm((prev) => ({
      ...prev,
      assigned_stands: prev.assigned_stands.includes(id)
        ? prev.assigned_stands.filter((x) => x !== id)
        : [...prev.assigned_stands, id],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await apiFetch(`/staff/${editingId}/`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await apiFetch('/staff/', { method: 'POST', body: JSON.stringify(form) });
    }
    setModalOpen(false);
    loadAll();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Remove this staff member?')) return;
    await apiFetch(`/staff/${id}/`, { method: 'DELETE' });
    loadAll();
  };

  const visible = staff.filter((m) => {
    if (roleFilter !== 'all' && m.role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return m.full_name.toLowerCase().includes(q) || m.username.toLowerCase().includes(q) || m.phone.includes(q);
    }
    return true;
  });

  return (
    <AppShell>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-64">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search name, phone, username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900"
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900">
            <option value="all">All Roles</option>
            <option value="manager">Managers</option>
            <option value="ops_manager">Ops Managers</option>
            <option value="technician">Technicians</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingId(null);
            setForm({ full_name: '', phone: '', email: '', username: '', password: '', role: 'manager', assigned_stands: [] });
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
        >
          <Plus size={15} /> Add Manager / Ops Manager / Technician
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2 border border-slate-200 bg-white px-4 py-3 text-xs">
        <span className="font-extrabold uppercase tracking-wide text-slate-500">Portal URLs:</span>
        <Link
          href="/technician"
          className="inline-flex items-center gap-1 border border-amber-200 bg-amber-50 px-2.5 py-1 font-bold text-amber-800 hover:bg-amber-100"
        >
          <ExternalLink size={11} /> Technician: /technician
        </Link>
        {stands.map((s) => (
          <Link
            key={s.id}
            href={`/hub/${s.id}`}
            className="inline-flex items-center gap-1 border border-emerald-200 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-800 hover:bg-emerald-100"
          >
            <ExternalLink size={11} /> {s.name}: /hub/{s.id}
          </Link>
        ))}
      </div>

      <div className="overflow-x-auto border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <th className="px-4 py-3 font-bold">Staff Member</th>
              <th className="px-4 py-3 font-bold">Role</th>
              <th className="px-4 py-3 font-bold">Assigned Stands</th>
              <th className="px-4 py-3 font-bold">Portal URL</th>
              <th className="px-4 py-3 font-bold">Contact</th>
              <th className="px-4 py-3 text-right font-bold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((m) => (
              <tr key={m.id} className="border-b border-slate-100">
                <td className="px-4 py-3">
                  <div className="font-bold text-slate-900">{m.full_name}</div>
                  <div className="text-[11px] text-slate-500">@{m.username}</div>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex items-center gap-1 border px-2 py-0.5 text-[11px] font-bold ${
                      m.role === 'ops_manager'
                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                        : m.role === 'technician'
                        ? 'border-amber-200 bg-amber-50 text-amber-700'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    <Shield size={11} />
                    {m.role === 'ops_manager' ? 'Ops Manager' : m.role === 'technician' ? 'Technician' : 'Manager'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {m.stand_names.length === 0 ? (
                    <span className="text-slate-400">All / Unassigned</span>
                  ) : (
                    <div className="flex flex-wrap gap-1">
                      {m.stand_names.map((sn) => (
                        <span key={sn} className="inline-flex items-center gap-1 border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          <MapPin size={10} /> {sn}
                        </span>
                      ))}
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  {m.role === 'technician' ? (
                    <div className="inline-flex items-center gap-1.5">
                      <Link href="/technician" className="font-mono text-[11px] font-bold text-amber-700 hover:underline">
                        /technician
                      </Link>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/technician`)}
                        className="border border-slate-200 bg-slate-50 p-1 text-slate-500 hover:text-slate-800"
                        title="Copy Technician Portal URL"
                      >
                        <Copy size={11} />
                      </button>
                    </div>
                  ) : m.assigned_stands.length > 0 ? (
                    <div className="flex flex-col gap-1">
                      {m.assigned_stands.map((sid, idx) => (
                        <div key={sid} className="inline-flex items-center gap-1.5">
                          <Link href={`/hub/${sid}`} className="font-mono text-[11px] font-bold text-emerald-700 hover:underline">
                            /hub/{sid} {m.stand_names[idx] ? `(${m.stand_names[idx]})` : ''}
                          </Link>
                          <button
                            type="button"
                            onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/hub/${sid}`)}
                            className="border border-slate-200 bg-slate-50 p-1 text-slate-500 hover:text-slate-800"
                            title="Copy Hub Dashboard URL"
                          >
                            <Copy size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-1.5">
                      <Link href="/hub" className="font-mono text-[11px] font-bold text-emerald-700 hover:underline">
                        /hub
                      </Link>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/hub`)}
                        className="border border-slate-200 bg-slate-50 p-1 text-slate-500 hover:text-slate-800"
                        title="Copy Hub Portal URL"
                      >
                        <Copy size={11} />
                      </button>
                    </div>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 text-slate-900"><Phone size={11} /> {m.phone || '—'}</div>
                  {m.email && <div className="flex items-center gap-1 text-[11px] text-slate-500"><Mail size={10} /> {m.email}</div>}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(m.id);
                        setForm({
                          full_name: m.full_name,
                          phone: m.phone,
                          email: m.email,
                          username: m.username,
                          password: '',
                          role: m.role as 'manager' | 'ops_manager' | 'technician',
                          assigned_stands: m.assigned_stands,
                        });
                        setModalOpen(true);
                      }}
                      className="border border-slate-300 bg-white p-1.5 text-slate-700"
                    >
                      <Edit2 size={13} />
                    </button>
                    <button type="button" onClick={() => handleDelete(m.id)} className="border border-red-200 bg-red-50 p-1.5 text-red-600">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-extrabold text-slate-900">{editingId ? 'Edit Staff Member' : 'Create Staff Member'}</h3>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-500"><X size={17} /></button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5 p-5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Full Name *</label>
                  <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Role *</label>
                  <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as typeof form.role })} className="w-full border border-slate-300 bg-white px-3 py-2 text-xs">
                    {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Phone *</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Username *</label>
                  <input required disabled={Boolean(editingId)} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs disabled:bg-slate-100" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">{editingId ? 'New Password' : 'Password *'}</label>
                  <input required={!editingId} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-bold uppercase text-slate-700">
                  Assign Specific Stands ({form.assigned_stands.length} selected)
                </label>
                <div className="grid max-h-36 grid-cols-2 gap-1.5 overflow-y-auto border border-slate-300 bg-slate-50 p-2">
                  {stands.map((s) => {
                    const checked = form.assigned_stands.includes(s.id);
                    return (
                      <label key={s.id} className={`flex cursor-pointer items-center gap-2 border px-2.5 py-1.5 text-xs ${checked ? 'border-emerald-500 bg-emerald-50 font-bold' : 'border-slate-200 bg-white'}`}>
                        <input type="checkbox" checked={checked} onChange={() => toggleStand(s.id)} className="accent-emerald-500" />
                        <span>{s.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700">Cancel</button>
                <button type="submit" className="inline-flex items-center gap-1.5 bg-emerald-500 px-4 py-2 text-xs font-bold text-white"><Check size={14} /> Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
