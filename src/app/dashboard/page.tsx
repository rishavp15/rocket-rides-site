'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Activity,
  CalendarCheck,
  AlertTriangle,
  CreditCard,
  ShieldCheck,
  Wallet,
  Boxes,
  Clock,
  Bike,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { RentalContract, ServiceTicket } from '@/types/fleet';

interface OverviewResponse {
  totalRiders: number;
  activeRentals: number;
  advanceBookings: number;
  totalDues: number;
  duesCount: number;
  rentalRevenue: number;
  serviceRevenue: number;
  recentRentals: RentalContract[];
  serviceTickets: ServiceTicket[];
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<OverviewResponse>({
    totalRiders: 0,
    activeRentals: 0,
    advanceBookings: 0,
    totalDues: 0,
    duesCount: 0,
    rentalRevenue: 0,
    serviceRevenue: 0,
    recentRentals: [],
    serviceTickets: [],
  });
  const [loading, setLoading] = useState(true);

  const [timeFilter, setTimeFilter] = useState<'7d' | '30d' | 'custom'>('7d');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });
  const [showCalendar, setShowCalendar] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [calMonth, setCalMonth] = useState<Date | null>(null);

  const [showRentSeries, setShowRentSeries] = useState(true);
  const [showServiceSeries, setShowServiceSeries] = useState(true);
  const [zoomGranularity, setZoomGranularity] = useState<'day' | 'week' | 'month'>('week');
  const [earningsView, setEarningsView] = useState<'trend' | 'rental_depth' | 'service_depth'>('trend');

  useEffect(() => {
    const d = new Date();
    setNow(d);
    setCalMonth(new Date(d.getFullYear(), d.getMonth(), 1));
    apiFetch<OverviewResponse>('/dashboard/overview/')
      .then((res) => setData(res))
      .catch((err) => console.error('Dashboard fetch error:', err))
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    { label: 'Total Riders', value: data.totalRiders.toLocaleString(), badge: 'Registered', positive: true, icon: <Users size={18} />, href: '/riders' },
    { label: 'Active Rides', value: data.activeRentals.toLocaleString(), badge: 'On Road', positive: true, icon: <Activity size={18} />, href: '/operations' },
    { label: 'Advance Bookings', value: data.advanceBookings.toLocaleString(), badge: `${data.advanceBookings} Queued`, positive: true, icon: <CalendarCheck size={18} />, href: '/operations' },
    { label: 'Outstanding Dues', value: `₹${data.totalDues.toLocaleString('en-IN')}`, badge: `${data.duesCount} Riders`, positive: false, icon: <AlertTriangle size={18} />, href: '/finance' },
    { label: 'Total Revenue', value: `₹${data.rentalRevenue.toLocaleString('en-IN')}`, badge: 'Collected', positive: true, icon: <CreditCard size={18} />, href: '/finance' },
  ];

  const quickActions = [
    { label: 'Account Approvals', href: '/riders', icon: <ShieldCheck size={16} /> },
    { label: 'Wallet Approvals', href: '/finance', icon: <Wallet size={16} /> },
    { label: 'Manage Fleet', href: '/fleet', icon: <Boxes size={16} /> },
    { label: 'Operations Hub', href: '/operations', icon: <Clock size={16} /> },
  ];

  // Filter rentals by selected range
  const refNow = now || new Date('2026-01-01T00:00:00Z');
  const filteredRentals = data.recentRentals.filter((r) => {
    const raw = r.created_at || r.start_date;
    if (!raw || !now) return true;
    const d = new Date(raw);
    if (timeFilter === '7d') return refNow.getTime() - d.getTime() <= 7 * 86400000;
    if (timeFilter === '30d') return refNow.getTime() - d.getTime() <= 30 * 86400000;
    if (timeFilter === 'custom') {
      if (customRange.start && d < new Date(customRange.start)) return false;
      if (customRange.end) {
        const endD = new Date(customRange.end);
        endD.setHours(23, 59, 59, 999);
        if (d > endD) return false;
      }
    }
    return true;
  });

  const periodOnRent = filteredRentals.length > 0 ? filteredRentals.filter((r) => r.status === 'active').length : data.activeRentals;
  const periodCollected = filteredRentals.length > 0
    ? filteredRentals.reduce((s, r) => s + Number(r.total_paid || 0), 0)
    : data.rentalRevenue;
  const periodPending = filteredRentals.length > 0
    ? filteredRentals.reduce((s, r) => s + Number(r.due_amount || 0), 0)
    : data.totalDues;
  const potentialRev = periodCollected + periodPending;
  const collectedPct = potentialRev > 0 ? Math.round((periodCollected / potentialRev) * 100) : 100;
  const arcLen = 188.5;
  const filledArc = (collectedPct / 100) * arcLen;

  const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const rangeLabel = (() => {
    if (!now) return 'Loading...';
    if (timeFilter === '7d') return `${fmtDate(new Date(refNow.getTime() - 7 * 86400000))} – ${fmtDate(refNow)}`;
    if (timeFilter === '30d') return `${fmtDate(new Date(refNow.getTime() - 30 * 86400000))} – ${fmtDate(refNow)}`;
    if (customRange.start && customRange.end) return `${fmtDate(new Date(customRange.start))} – ${fmtDate(new Date(customRange.end))}`;
    if (customRange.start) return `From ${fmtDate(new Date(customRange.start))}`;
    return 'Select date range';
  })();

  const overdueRentals = data.recentRentals.filter((r) => r.payment_status === 'overdue' || Number(r.due_amount) > 0);

  return (
    <AppShell>
      {/* KPI Grid */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => router.push(kpi.href)}
            className="border border-slate-200 bg-white p-4 text-left transition-shadow hover:shadow-md"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className={`p-2 ${kpi.positive ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                {kpi.icon}
              </div>
              <span
                className={`px-2 py-0.5 text-[11px] font-bold ${
                  kpi.positive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'
                }`}
              >
                {kpi.badge}
              </span>
            </div>
            <div className="text-xs font-semibold text-slate-500">{kpi.label}</div>
            <div className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900">
              {loading ? '...' : kpi.value}
            </div>
          </button>
        ))}
      </div>

      {/* Main Bento Row: Left (Vehicles on Rent + Quick Actions) | Right (2D Earnings Breakdown) */}
      <div className="mb-5 grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
        <div className="flex flex-col gap-5">
          {/* Card 1: Vehicles on Rent & Revenue */}
          <div className="border border-slate-200 bg-white p-5">
            <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-slate-900">Vehicles on Rent & Revenue</h2>
                <p className="text-xs text-slate-500">Active rented fleet vs. collected & pending revenue</p>
              </div>

              <div className="relative">
                <div className="inline-flex gap-0.5 border border-slate-200 bg-slate-100 p-0.5">
                  {(['7d', '30d', 'custom'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setTimeFilter(opt);
                        if (opt === 'custom') setShowCalendar((p) => (timeFilter === 'custom' ? !p : true));
                        else setShowCalendar(false);
                      }}
                      className={`px-2.5 py-1 text-[11px] font-bold uppercase ${
                        timeFilter === opt ? 'bg-emerald-500 text-white' : 'text-slate-600'
                      }`}
                    >
                      {opt === 'custom' ? 'Custom' : opt}
                    </button>
                  ))}
                </div>
                <div className="mt-1 text-right text-[11px] font-semibold text-slate-500">{rangeLabel}</div>

                {/* Floating Range Calendar */}
                {timeFilter === 'custom' && showCalendar && calMonth && (() => {
                  const y = calMonth.getFullYear();
                  const m = calMonth.getMonth();
                  const firstDay = new Date(y, m, 1).getDay();
                  const daysInMonth = new Date(y, m + 1, 0).getDate();
                  const cells: (number | null)[] = Array.from({ length: firstDay }, () => null);
                  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
                  const toIso = (d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

                  const pickDay = (d: number) => {
                    const iso = toIso(d);
                    if (!customRange.start || (customRange.start && customRange.end)) {
                      setCustomRange({ start: iso, end: '' });
                    } else if (iso < customRange.start) {
                      setCustomRange({ start: iso, end: customRange.start });
                      setShowCalendar(false);
                    } else {
                      setCustomRange({ start: customRange.start, end: iso });
                      setShowCalendar(false);
                    }
                  };

                  return (
                    <div className="absolute top-full right-0 z-40 mt-2 w-68 border border-slate-200 bg-white p-3.5 shadow-xl">
                      <div className="mb-2.5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setCalMonth(new Date(y, m - 1, 1))}
                          className="border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700"
                        >
                          ‹
                        </button>
                        <span className="text-xs font-bold text-slate-900">
                          {calMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCalMonth(new Date(y, m + 1, 1))}
                          className="border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700"
                        >
                          ›
                        </button>
                      </div>
                      <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold text-slate-400">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
                          <div key={w}>{w}</div>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-y-0.5 text-center">
                        {cells.map((d, idx) => {
                          if (!d) return <div key={`e-${idx}`} />;
                          const iso = toIso(d);
                          const isEdge = iso === customRange.start || iso === customRange.end;
                          const inRange = Boolean(customRange.start && customRange.end && iso > customRange.start && iso < customRange.end);
                          return (
                            <button
                              key={iso}
                              type="button"
                              onClick={() => pickDay(d)}
                              className={`h-7 text-xs ${
                                isEdge
                                  ? 'bg-emerald-500 font-bold text-white'
                                  : inRange
                                  ? 'bg-emerald-100 font-semibold text-emerald-900'
                                  : 'text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {d}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="flex flex-col items-center gap-4">
              <svg width="160" height="92" viewBox="0 0 160 92">
                <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="#fee2e2" strokeWidth="14" strokeLinecap="round" />
                <path d="M 20 80 A 60 60 0 0 1 140 80" fill="none" stroke="#10b981" strokeWidth="14" strokeLinecap="round" strokeDasharray={`${filledArc} ${arcLen}`} />
                <text x="80" y="64" textAnchor="middle" fontSize="20" fontWeight="800" fill="#0f172a">{collectedPct}%</text>
                <text x="80" y="80" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#64748b">Revenue Collected</text>
              </svg>

              <div className="grid w-full grid-cols-3 gap-2">
                <div className="border border-slate-200 bg-slate-50 p-2.5 text-center">
                  <div className="text-[11px] font-semibold text-slate-500">On Rent</div>
                  <div className="text-base font-extrabold tabular-nums text-slate-900">{periodOnRent}</div>
                </div>
                <div className="border border-emerald-200 bg-emerald-50 p-2.5 text-center">
                  <div className="text-[11px] font-semibold text-emerald-700">Collected</div>
                  <div className="text-sm font-extrabold tabular-nums text-emerald-600">₹{periodCollected.toLocaleString('en-IN')}</div>
                </div>
                <div className="border border-red-200 bg-red-50 p-2.5 text-center">
                  <div className="text-[11px] font-semibold text-red-700">Pending</div>
                  <div className="text-sm font-extrabold tabular-nums text-red-600">₹{periodPending.toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex-1 border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-[15px] font-bold text-slate-900">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-2">
              {quickActions.map((act) => (
                <button
                  key={act.label}
                  type="button"
                  onClick={() => router.push(act.href)}
                  className="flex items-center gap-2.5 border border-slate-200 bg-slate-50 px-3 py-2.5 text-left text-xs font-semibold text-slate-900 hover:border-emerald-400"
                >
                  <span className="bg-emerald-50 p-1.5 text-emerald-600">{act.icon}</span>
                  <span>{act.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 2: Interactive 2D Earnings Breakdown */}
        <div className="flex flex-col gap-3.5 border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">Earnings Breakdown (2D)</h2>
              <p className="text-xs text-slate-500">
                {earningsView === 'trend'
                  ? 'Rental vs. service revenue over time'
                  : earningsView === 'rental_depth'
                  ? 'Top revenue-generating vehicles'
                  : 'Top revenue-generating service types'}
              </p>
            </div>
            <div className="inline-flex gap-0.5 border border-slate-200 bg-slate-100 p-0.5">
              {[
                { id: 'trend', label: '2D Trend' },
                { id: 'rental_depth', label: 'By Vehicle' },
                { id: 'service_depth', label: 'By Service' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setEarningsView(t.id as typeof earningsView)}
                  className={`px-2.5 py-1 text-[11px] font-bold ${
                    earningsView === t.id ? 'bg-emerald-500 text-white' : 'text-slate-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {earningsView === 'trend' && (() => {
            const count = zoomGranularity === 'day' ? 7 : 6;
            const buckets: { label: string; rent: number; service: number }[] = [];
            for (let i = count - 1; i >= 0; i--) {
              let label = '';
              let startMs = 0;
              let endMs = 0;
              if (zoomGranularity === 'day') {
                const d = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate() - i);
                startMs = d.getTime();
                endMs = startMs + 86399999;
                label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
              } else if (zoomGranularity === 'week') {
                const endD = new Date(refNow.getFullYear(), refNow.getMonth(), refNow.getDate() - i * 7);
                const startD = new Date(endD.getTime() - 6 * 86400000);
                startMs = startD.getTime();
                endMs = endD.getTime() + 86399999;
                label = `${startD.getDate()} ${startD.toLocaleDateString('en-IN', { month: 'short' })}`;
              } else {
                const d = new Date(refNow.getFullYear(), refNow.getMonth() - i, 1);
                const nextD = new Date(refNow.getFullYear(), refNow.getMonth() - i + 1, 1);
                startMs = d.getTime();
                endMs = nextD.getTime() - 1;
                label = d.toLocaleDateString('en-IN', { month: 'short' });
              }

              const rent = data.recentRentals.reduce((s, r) => {
                const t = new Date(r.created_at).getTime();
                return t >= startMs && t <= endMs ? s + Number(r.total_paid || 0) : s;
              }, 0);
              const service = data.serviceTickets.reduce((s, st) => {
                const t = new Date(st.created_at).getTime();
                return t >= startMs && t <= endMs ? s + Number(st.total_amount || 0) : s;
              }, 0);
              buckets.push({ label, rent, service });
            }

            const totalRent = buckets.reduce((s, b) => s + b.rent, 0) || data.rentalRevenue;
            const totalSvc = buckets.reduce((s, b) => s + b.service, 0) || data.serviceRevenue;
            const maxY = Math.max(1, ...buckets.map((b) => Math.max(showRentSeries ? b.rent : 0, showServiceSeries ? b.service : 0)));

            const W = 520;
            const H = 220;
            const padL = 48;
            const padR = 22;
            const padT = 18;
            const padB = 30;
            const plotW = W - padL - padR;
            const plotH = H - padT - padB;
            const toX = (i: number) => padL + (buckets.length > 1 ? (i / (buckets.length - 1)) * plotW : plotW / 2);
            const toY = (v: number) => padT + plotH - (v / maxY) * plotH;

            const rentPts = buckets.map((b, i) => `${toX(i)},${toY(b.rent)}`).join(' ');
            const svcPts = buckets.map((b, i) => `${toX(i)},${toY(b.service)}`).join(' ');

            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-slate-50 px-3 py-2">
                  <div className="flex items-center gap-4">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <input type="checkbox" checked={showRentSeries} onChange={(e) => setShowRentSeries(e.target.checked)} className="accent-emerald-500" />
                      <span className="h-2 w-2 bg-emerald-500" />
                      <span>Rent (₹{totalRent.toLocaleString('en-IN')})</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <input type="checkbox" checked={showServiceSeries} onChange={(e) => setShowServiceSeries(e.target.checked)} className="accent-sky-500" />
                      <span className="h-2 w-2 bg-sky-500" />
                      <span>Service (₹{totalSvc.toLocaleString('en-IN')})</span>
                    </label>
                  </div>

                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={zoomGranularity === 'month'}
                      onClick={() => setZoomGranularity((g) => (g === 'day' ? 'week' : 'month'))}
                      className="h-6 w-6 border border-slate-300 bg-white text-xs font-extrabold text-slate-700 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="min-w-12 text-center text-[11px] font-bold text-slate-700">
                      {zoomGranularity === 'day' ? 'Daily' : zoomGranularity === 'week' ? 'Weekly' : 'Monthly'}
                    </span>
                    <button
                      type="button"
                      disabled={zoomGranularity === 'day'}
                      onClick={() => setZoomGranularity((g) => (g === 'month' ? 'week' : 'day'))}
                      className="h-6 w-6 border border-slate-300 bg-white text-xs font-extrabold text-slate-700 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex flex-1 items-center">
                  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-full min-h-60 w-full">
                    {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                      const y = padT + plotH * (1 - t);
                      const val = Math.round(maxY * t);
                      return (
                        <g key={t}>
                          <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#f1f5f9" strokeWidth="1" />
                          <text x={padL - 8} y={y} dy="0.32em" textAnchor="end" fontSize="10" fill="#94a3b8" fontWeight="600">
                            {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                          </text>
                        </g>
                      );
                    })}
                    {buckets.map((b, i) => (
                      <text key={b.label + i} x={toX(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="#64748b" fontWeight="600">
                        {b.label}
                      </text>
                    ))}
                    {showRentSeries && (
                      <g>
                        <polygon points={`${padL},${padT + plotH} ${rentPts} ${toX(buckets.length - 1)},${padT + plotH}`} fill="rgba(16,185,129,0.14)" />
                        <polyline fill="none" stroke="#10b981" strokeWidth="2.5" points={rentPts} />
                        {buckets.map((b, i) => (
                          <circle key={i} cx={toX(i)} cy={toY(b.rent)} r="3.5" fill="#10b981" stroke="#fff" strokeWidth="1.5">
                            <title>{`${b.label} Rent: ₹${b.rent.toLocaleString('en-IN')}`}</title>
                          </circle>
                        ))}
                      </g>
                    )}
                    {showServiceSeries && (
                      <g>
                        <polygon points={`${padL},${padT + plotH} ${svcPts} ${toX(buckets.length - 1)},${padT + plotH}`} fill="rgba(14,165,233,0.14)" />
                        <polyline fill="none" stroke="#0ea5e9" strokeWidth="2.5" points={svcPts} />
                        {buckets.map((b, i) => (
                          <circle key={i} cx={toX(i)} cy={toY(b.service)} r="3.5" fill="#0ea5e9" stroke="#fff" strokeWidth="1.5">
                            <title>{`${b.label} Service: ₹${b.service.toLocaleString('en-IN')}`}</title>
                          </circle>
                        ))}
                      </g>
                    )}
                  </svg>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                  <span className="font-semibold text-slate-500">
                    {showRentSeries && showServiceSeries ? 'Showing Rent + Service' : showRentSeries ? 'Showing Rent Only' : showServiceSeries ? 'Showing Service Only' : 'Select a series above'}
                  </span>
                  <span className="font-extrabold tabular-nums text-slate-900">
                    Total: ₹{((showRentSeries ? totalRent : 0) + (showServiceSeries ? totalSvc : 0)).toLocaleString('en-IN')}
                  </span>
                </div>
              </>
            );
          })()}

          {earningsView === 'rental_depth' && (() => {
            const byVeh: Record<string, number> = {};
            data.recentRentals.forEach((r) => {
              const key = r.vehicle_code || 'Unassigned';
              byVeh[key] = (byVeh[key] || 0) + Number(r.total_paid || 0);
            });
            const ranked = Object.entries(byVeh).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount).slice(0, 6);
            const maxAmt = Math.max(1, ...ranked.map((r) => r.amount));
            return ranked.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">No vehicle rental revenue records yet.</div>
            ) : (
              <div className="flex flex-col gap-3">
                {ranked.map((item) => (
                  <div key={item.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-slate-900">{item.name}</span>
                      <span className="font-bold tabular-nums text-emerald-600">₹{item.amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100">
                      <div className="h-full bg-emerald-500" style={{ width: `${Math.max(4, Math.round((item.amount / maxAmt) * 100))}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}

          {earningsView === 'service_depth' && (() => {
            const bySvc: Record<string, number> = {};
            data.serviceTickets.forEach((st) => {
              const key = st.service_type || 'General Service';
              bySvc[key] = (bySvc[key] || 0) + Number(st.total_amount || 0);
            });
            const ranked = Object.entries(bySvc).map(([name, amount]) => ({ name, amount })).sort((a, b) => b.amount - a.amount).slice(0, 6);
            const maxAmt = Math.max(1, ...ranked.map((r) => r.amount));
            return ranked.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">No service revenue records yet.</div>
            ) : (
              <div className="flex flex-col gap-3">
                {ranked.map((item) => (
                  <div key={item.name}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="font-semibold text-slate-900">{item.name}</span>
                      <span className="font-bold tabular-nums text-sky-600">₹{item.amount.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100">
                      <div className="h-full bg-sky-500" style={{ width: `${Math.max(4, Math.round((item.amount / maxAmt) * 100))}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>
      </div>

      {/* Bottom Row: Overdue Alerts + Recent Rentals */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-slate-900">Overdue Alerts</h2>
            <span className={`px-2 py-0.5 text-[11px] font-bold ${overdueRentals.length > 0 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}`}>
              {overdueRentals.length} Overdue
            </span>
          </div>
          <p className="mb-4 text-xs text-slate-500">
            {overdueRentals.length > 0
              ? `${overdueRentals.length} rental(s) currently require payment follow-up.`
              : 'All active rentals are up to date with no overdue payments.'}
          </p>
          <button
            type="button"
            onClick={() => router.push('/finance')}
            className="w-full border border-emerald-200 bg-emerald-50 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
          >
            Open Finance & Dues
          </button>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-slate-900">Recent Rentals</h2>
            <button
              type="button"
              onClick={() => router.push('/operations')}
              className="border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-emerald-600"
            >
              View All
            </button>
          </div>
          {data.recentRentals.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">No rentals logged yet.</div>
          ) : (
            <div className="flex flex-col gap-2">
              {data.recentRentals.slice(0, 4).map((r) => (
                <div key={r.id} className="flex items-center justify-between border border-slate-100 bg-slate-50 px-3 py-2">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-emerald-50 p-1.5 text-emerald-600">
                      <Bike size={15} />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">{r.rider_name || `Rider #${r.rider}`}</div>
                      <div className="text-[11px] text-slate-500">{r.vehicle_code || r.plan_name || 'EV Rental'}</div>
                    </div>
                  </div>
                  <span className="bg-emerald-50 px-2 py-0.5 text-[11px] font-bold capitalize text-emerald-700">{r.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
