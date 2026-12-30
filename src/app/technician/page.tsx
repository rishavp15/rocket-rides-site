'use client';

import React, { useEffect, useState } from 'react';
import { Wrench, CheckCircle, Clock, RefreshCw, UserCheck, Layers } from 'lucide-react';
import AppShell from '@/components/AppShell';
import RoleLoginCard from '@/components/RoleLoginCard';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { ServiceTicket } from '@/types/fleet';

export default function TechnicianPortalPage() {
  const { user, loading } = useAuth();
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [filter, setFilter] = useState<'all' | 'mine' | 'in_progress' | 'parts_only' | 'completed'>('all');

  const load = () => {
    apiFetch<ServiceTicket[]>('/services/').then(setTickets).catch(() => setTickets([]));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (!loading && !user) {
    return (
      <RoleLoginCard
        title="Technician Sign In"
        subtitle="Sign in to view and complete workshop service tickets."
        badge="Technician Portal"
      />
    );
  }

  const startWork = async (id: number) => {
    await apiFetch(`/services/${id}/`, { method: 'PATCH', body: JSON.stringify({ status: 'in_progress' }) }).catch(() => null);
    load();
  };

  const markFixed = async (id: number) => {
    await apiFetch(`/services/${id}/mark_fixed/`, { method: 'POST', body: JSON.stringify({}) }).catch(() => null);
    load();
  };

  const visible = tickets.filter((t) => {
    if (filter === 'mine') return t.assigned_technician_name === user?.username;
    if (filter === 'all') return true;
    return t.status === filter;
  });

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          {[
            { id: 'all', label: `All Queue (${tickets.length})`, icon: <Wrench size={15} /> },
            { id: 'mine', label: 'My Assigned', icon: <UserCheck size={15} /> },
            { id: 'in_progress', label: 'In Progress', icon: <Clock size={15} /> },
            { id: 'parts_only', label: 'Parts Only', icon: <Layers size={15} /> },
            { id: 'completed', label: 'Completed', icon: <CheckCircle size={15} /> },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setFilter(s.id as typeof filter)}
              className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
                filter === s.id ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
              }`}
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3 px-4">
          <span className="hidden text-xs text-slate-400 sm:inline">
            @{user?.username} ({user?.role})
          </span>
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700">
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visible.map((t) => (
            <div key={t.id} className="border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">{t.vehicle_code}</div>
                  <div className="text-xs font-semibold text-emerald-700">{t.service_type}</div>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10.5px] font-bold uppercase ${
                    t.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {t.status.replace('_', ' ')}
                </span>
              </div>

              <p className="mb-3 text-xs text-slate-600">{t.notes || t.parts_summary || 'Standard inspection & service'}</p>

              <div className="mb-3 flex flex-wrap gap-3 border-t border-b border-slate-100 py-2 text-[11px] text-slate-600">
                <span>
                  Assigned: <strong className="text-slate-900">{t.assigned_technician_name ? `@${t.assigned_technician_name}` : 'Unassigned'}</strong>
                </span>
                <span>
                  Completed By: <strong className="text-emerald-700">{t.completed_by_name ? `@${t.completed_by_name}` : 'Pending'}</strong>
                </span>
                {t.payment_status === 'partial' && (
                  <span className="font-bold text-amber-700">
                    Parts Paid: ₹{Number(t.parts_paid_amount || 0).toLocaleString('en-IN')} / ₹{Number(t.total_amount).toLocaleString('en-IN')}
                  </span>
                )}
              </div>

              <div className="flex gap-2">
                {(t.status === 'reported' || t.status === 'parts_only') && (
                  <button type="button" onClick={() => startWork(t.id)} className="inline-flex items-center gap-1 bg-sky-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-sky-700">
                    <Clock size={13} /> Start Work
                  </button>
                )}
                {t.status !== 'completed' && (
                  <button type="button" onClick={() => markFixed(t.id)} className="inline-flex items-center gap-1 bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600">
                    <CheckCircle size={13} /> Mark Fixed
                  </button>
                )}
              </div>
            </div>
          ))}
          {visible.length === 0 && (
            <div className="col-span-full border border-slate-200 bg-white p-8 text-center text-xs text-slate-400">
              <Wrench size={24} className="mx-auto mb-2 text-slate-300" />
              No service tickets in this queue.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
