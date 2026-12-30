'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Bike, DollarSign, RefreshCw, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import RoleLoginCard from '@/components/RoleLoginCard';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { StandOverview } from '@/types/fleet';

export default function HubPortalPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [hubs, setHubs] = useState<StandOverview[]>([]);
  const [tab, setTab] = useState<'overview' | 'operations'>('overview');

  const load = () => {
    apiFetch<StandOverview[]>('/stands/overview/').then(setHubs).catch(() => setHubs([]));
  };

  useEffect(() => {
    if (user) load();
  }, [user]);

  if (!loading && !user) {
    return (
      <RoleLoginCard
        title="Hub Manager Sign In"
        subtitle="Sign in to manage your assigned stand & fleet operations."
        badge="Hub Portal"
      />
    );
  }

  const assignedIds = user?.stands?.map((s) => s.id) || [];
  const visibleHubs = assignedIds.length > 0 ? hubs.filter((h) => assignedIds.includes(h.id)) : hubs;

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
              tab === 'overview' ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
            }`}
          >
            <MapPin size={15} />
            <span>Hub Portal Overview</span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/operations')}
            className="flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] font-medium text-slate-400 hover:text-white"
          >
            <Bike size={15} />
            <span>Operations Hub</span>
          </button>
        </div>
        <div className="flex items-center gap-2 px-4">
          <span className="hidden text-xs text-slate-400 sm:inline">
            @{user?.username} ({user?.role})
          </span>
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <RefreshCw size={13} /> Refresh
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {visibleHubs.map((h) => (
            <div key={h.id} className="border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin size={17} className="text-emerald-600" />
                  <span className="text-base font-extrabold text-slate-900">{h.name}</span>
                </div>
                <span className="bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-700">{h.total_vehicles} EVs</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-slate-50 p-2.5">
                  <div className="text-slate-500">Available</div>
                  <div className="text-base font-extrabold text-emerald-600">{h.available_vehicles}</div>
                </div>
                <div className="bg-slate-50 p-2.5">
                  <div className="text-slate-500">On Rent</div>
                  <div className="text-base font-extrabold text-sky-600">{h.rented_vehicles}</div>
                </div>
                <div className="bg-slate-50 p-2.5">
                  <div className="text-slate-500">Revenue</div>
                  <div className="text-base font-extrabold text-slate-900">₹{h.revenue.toLocaleString('en-IN')}</div>
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1"><Bike size={13} /> {h.active_rentals} Active Rentals</span>
                  <span className="inline-flex items-center gap-1 text-red-600"><DollarSign size={13} /> ₹{h.dues.toLocaleString('en-IN')} Dues</span>
                </div>
                <Link
                  href={`/hub/${h.id}`}
                  className="inline-flex items-center gap-1 bg-emerald-500 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
                >
                  <ExternalLink size={12} /> Open Hub Operations
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
