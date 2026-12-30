'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  FileText,
  Bike,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Receipt,
  Printer,
  Check,
  Search,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import ReceiptModal from '@/components/ReceiptModal';
import { apiFetch } from '@/lib/api';
import { openRentInvoiceWindow, type ReceiptPayload } from '@/lib/invoices';
import type { RentalContract, Stand } from '@/types/fleet';

export default function RentalsPage() {
  const [rentals, setRentals] = useState<RentalContract[]>([]);
  const [stands, setStands] = useState<Stand[]>([]);
  const [tab, setTab] = useState<'all' | 'active' | 'pre_booking' | 'past' | 'dues'>('all');
  const [search, setSearch] = useState('');
  const [standFilter, setStandFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [receiptData, setReceiptData] = useState<ReceiptPayload | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      apiFetch<RentalContract[]>('/rentals/').catch(() => []),
      apiFetch<Stand[]>('/stands/').catch(() => []),
    ])
      .then(([r, s]) => {
        setRentals(r);
        setStands(s);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markPaid = async (r: RentalContract) => {
    const amount = Number(r.due_amount || 0);
    await apiFetch(`/rentals/${r.id}/mark_paid/`, {
      method: 'POST',
      body: JSON.stringify({ amount, payment_mode: 'cash', notes: 'Rental payment collected' }),
    }).catch(() => null);
    setReceiptData({
      receiptNumber: `RR-${r.id}-${Date.now().toString().slice(-4)}`,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      riderName: r.rider_name || 'Rider',
      riderPhone: r.rider_phone || '',
      vehicleCode: r.vehicle_code || 'Unassigned',
      planName: r.plan_name || 'Standard Plan',
      amountPaid: amount,
      paymentMode: 'cash',
      remarks: 'Marked paid from Rentals',
    });
    load();
  };

  const activeList = rentals.filter((r) => r.status === 'active');
  const preBookings = rentals.filter((r) => r.status === 'pre_booking');
  const pastList = rentals.filter((r) => r.status === 'completed' || r.status === 'cancelled');
  const duesList = rentals.filter((r) => Number(r.due_amount) > 0 || r.payment_status === 'overdue');

  const totalCollected = rentals.reduce((s, r) => s + Number(r.total_paid || 0), 0);
  const totalDues = rentals.reduce((s, r) => s + Number(r.due_amount || 0), 0);

  const visible = rentals.filter((r) => {
    if (tab === 'active' && r.status !== 'active') return false;
    if (tab === 'pre_booking' && r.status !== 'pre_booking') return false;
    if (tab === 'past' && r.status !== 'completed' && r.status !== 'cancelled') return false;
    if (tab === 'dues' && Number(r.due_amount) <= 0 && r.payment_status !== 'overdue') return false;
    if (standFilter !== 'all' && String(r.stand) !== standFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        (r.rider_name || '').toLowerCase().includes(q) ||
        (r.rider_phone || '').toLowerCase().includes(q) ||
        (r.vehicle_code || '').toLowerCase().includes(q) ||
        (r.plan_name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const standNameMap = new Map(stands.map((s) => [s.id, s.name]));

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          {[
            { id: 'all', label: `All Rentals (${rentals.length})`, icon: <FileText size={15} /> },
            { id: 'active', label: `Current / Active (${activeList.length})`, icon: <Bike size={15} /> },
            { id: 'pre_booking', label: `Pre-Bookings (${preBookings.length})`, icon: <Clock size={15} /> },
            { id: 'past', label: `Past / Completed (${pastList.length})`, icon: <CheckCircle size={15} /> },
            { id: 'dues', label: `Dues / Overdue (${duesList.length})`, icon: <AlertTriangle size={15} /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
                tab === t.id ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 px-4">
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
        {/* Summary KPI Strip */}
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <div className="border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Total Contracts</div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-slate-900">{rentals.length}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Current Active</div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-emerald-600">{activeList.length}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Past / Closed</div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-slate-700">{pastList.length}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Rent Collected</div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-emerald-600">₹{totalCollected.toLocaleString('en-IN')}</div>
          </div>
          <div className="border border-slate-200 bg-white p-3.5">
            <div className="text-[11px] font-semibold text-slate-500">Pending Dues</div>
            <div className="mt-1 text-lg font-extrabold tabular-nums text-red-600">₹{totalDues.toLocaleString('en-IN')}</div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-72">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search rider, phone, vehicle, plan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
            />
          </div>
          <select
            value={standFilter}
            onChange={(e) => setStandFilter(e.target.value)}
            className="border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">All Hubs / Stands</option>
            {stands.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {/* Rentals Table */}
        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-bold">ID &amp; Dates</th>
                <th className="px-4 py-3 font-bold">Rider</th>
                <th className="px-4 py-3 font-bold">Vehicle &amp; Hub</th>
                <th className="px-4 py-3 font-bold">Plan / Cycle</th>
                <th className="px-4 py-3 font-bold">Paid / Due</th>
                <th className="px-4 py-3 font-bold">Contract Status</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">Loading rental records...</td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">No rental records match this filter.</td>
                </tr>
              ) : (
                visible.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">#{r.id}</div>
                      <div className="text-[11px] text-slate-500">
                        Start: {r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—'}
                      </div>
                      {r.end_date && (
                        <div className="text-[11px] text-slate-400">
                          End: {new Date(r.end_date).toLocaleDateString('en-IN')}
                        </div>
                      )}
                      {!r.end_date && r.next_due_date && (
                        <div className="text-[11px] text-amber-700">
                          Next Due: {new Date(r.next_due_date).toLocaleDateString('en-IN')}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/riders/${r.rider}`} className="font-bold text-emerald-700 hover:underline">
                        {r.rider_name || `Rider #${r.rider}`}
                      </Link>
                      <div className="text-[11px] text-slate-500">{r.rider_phone || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      {r.vehicle ? (
                        <Link href={`/fleet/${r.vehicle}`} className="font-bold text-slate-900 hover:text-emerald-700 hover:underline">
                          {r.vehicle_code}
                        </Link>
                      ) : (
                        <span className="text-slate-400">Unassigned</span>
                      )}
                      <div className="text-[11px] text-slate-500">
                        {r.stand ? standNameMap.get(r.stand) || `Hub #${r.stand}` : 'No Hub'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{r.plan_name || 'Standard'}</div>
                      <div className="text-[11px] uppercase text-slate-500">{r.billing_cycle || 'weekly'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold tabular-nums text-emerald-600">
                        Paid: ₹{Number(r.total_paid || 0).toLocaleString('en-IN')}
                      </div>
                      <div className={`text-[11px] font-bold tabular-nums ${Number(r.due_amount) > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                        Due: ₹{Number(r.due_amount || 0).toLocaleString('en-IN')} ({r.payment_status})
                      </div>
                    </td>
                    <td className="px-4 py-3 uppercase">
                      <span
                        className={`px-2 py-0.5 text-[10px] font-bold ${
                          r.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : r.status === 'pre_booking'
                              ? 'bg-sky-50 text-sky-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {r.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setReceiptData({
                              receiptNumber: `INV-${r.id}`,
                              date: r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—',
                              riderName: r.rider_name || 'Rider',
                              riderPhone: r.rider_phone || '',
                              vehicleCode: r.vehicle_code || 'Unassigned',
                              planName: r.plan_name || 'Standard Plan',
                              amountPaid: Number(r.total_paid || 0),
                              paymentMode: r.payment_status,
                              remarks: `Contract ${r.status} • Due: ₹${Number(r.due_amount || 0).toLocaleString('en-IN')}`,
                            })
                          }
                          className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Receipt size={11} /> Receipt
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openRentInvoiceWindow({
                              receiptNumber: `INV-${r.id}`,
                              date: r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—',
                              riderName: r.rider_name || 'Rider',
                              riderPhone: r.rider_phone || '',
                              vehicleCode: r.vehicle_code || 'Unassigned',
                              planName: r.plan_name || 'Standard Plan',
                              amountPaid: Number(r.total_paid || 0),
                              paymentMode: r.payment_status,
                              remarks: `Contract ${r.status}`,
                            })
                          }
                          className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Printer size={11} /> Invoice
                        </button>
                        {r.payment_status !== 'paid' && Number(r.due_amount) > 0 && (
                          <button
                            type="button"
                            onClick={() => markPaid(r)}
                            className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-600"
                          >
                            <Check size={11} /> Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal open={Boolean(receiptData)} onClose={() => setReceiptData(null)} data={receiptData} />
    </AppShell>
  );
}
