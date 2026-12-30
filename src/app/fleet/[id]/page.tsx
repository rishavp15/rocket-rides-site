'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bike,
  Users,
  Wrench,
  Calendar as CalendarIcon,
  Edit2,
  UserMinus,
  X,
  Power,
  Printer,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import { openRentInvoiceWindow, openServiceInvoiceWindow } from '@/lib/invoices';
import type { Vehicle, RentalContract, ServiceTicket, Stand } from '@/types/fleet';

interface VehicleHistoryResponse {
  vehicle: Vehicle;
  rentals: RentalContract[];
  services: ServiceTicket[];
  total_revenue: number;
  total_service_cost: number;
  total_dues?: number;
  net_profit?: number;
}

function VehicleDetailInner() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);
  const [data, setData] = useState<VehicleHistoryResponse | null>(null);
  const [stands, setStands] = useState<Stand[]>([]);
  const [historyTab, setHistoryTab] = useState<'calendar' | 'riders' | 'services'>('calendar');
  const [calMonth, setCalMonth] = useState<Date | null>(null);
  const [selectedDay, setSelectedDay] = useState<{ date: string; rentals: RentalContract[]; services: ServiceTicket[] } | null>(null);

  const [showEdit, setShowEdit] = useState(false);
  const [editForm, setEditForm] = useState({ model_name: '', status: 'available', battery_id: '', stand: '' });
  const [showUnassign, setShowUnassign] = useState(false);
  const [unassignDate, setUnassignDate] = useState('');
  const [togglingPower, setTogglingPower] = useState(false);

  const load = () => {
    Promise.all([
      apiFetch<VehicleHistoryResponse>(`/vehicles/${id}/history/`),
      apiFetch<Stand[]>('/stands/').catch(() => []),
    ])
      .then(([res, std]) => {
        setData(res);
        setStands(std);
        setEditForm({
          model_name: res.vehicle.model_name,
          status: res.vehicle.status,
          battery_id: res.vehicle.battery_id || '',
          stand: res.vehicle.stand ? String(res.vehicle.stand) : '',
        });
      })
      .catch(() => setData(null));
  };

  useEffect(() => {
    const now = new Date();
    setCalMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setUnassignDate(new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
    load();
  }, [id]);

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/vehicles/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ ...editForm, stand: editForm.stand ? Number(editForm.stand) : null }),
    });
    setShowEdit(false);
    load();
  };

  const handleUnassign = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch(`/vehicles/${id}/unassign/`, {
      method: 'POST',
      body: JSON.stringify({ end_date: unassignDate ? new Date(unassignDate).toISOString() : undefined }),
    });
    setShowUnassign(false);
    load();
  };

  const handleTogglePower = async () => {
    if (!data) return;
    setTogglingPower(true);
    try {
      await apiFetch(`/vehicles/${id}/toggle_shutdown/`, {
        method: 'POST',
        body: JSON.stringify({ is_immobilized: !data.vehicle.is_immobilized }),
      });
      load();
    } finally {
      setTogglingPower(false);
    }
  };

  if (!data) {
    return (
      <AppShell>
        <div className="border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">Loading vehicle details...</div>
      </AppShell>
    );
  }

  const { vehicle, rentals, services, total_revenue, total_service_cost } = data;
  const totalDues = data.total_dues ?? rentals.reduce((s, r) => s + Number(r.due_amount || 0), 0);
  const netProfit = data.net_profit ?? total_revenue - total_service_cost;
  const activeRental = rentals.find((r) => r.status === 'active');

  return (
    <AppShell noPadding>
      {/* Top Navbar */}
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          <button
            type="button"
            onClick={() => router.push('/fleet')}
            className="flex h-full items-center gap-1.5 border-r border-slate-800 px-4 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft size={14} /> Vehicles
          </button>
          {[
            { id: 'calendar', label: 'Calendar View', icon: <CalendarIcon size={14} /> },
            { id: 'riders', label: `Rider History (${rentals.length})`, icon: <Users size={14} /> },
            { id: 'services', label: `Service & Work Done (${services.length})`, icon: <Wrench size={14} /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setHistoryTab(t.id as typeof historyTab)}
              className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
                historyTab === t.id ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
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
            disabled={togglingPower}
            onClick={handleTogglePower}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white ${
              vehicle.is_immobilized ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            <Power size={12} /> {vehicle.is_immobilized ? 'Restore Power' : 'Shut Down'}
          </button>
          <button
            type="button"
            onClick={() => setShowEdit(true)}
            className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <Edit2 size={12} /> Edit
          </button>
          {vehicle.status === 'rented' && (
            <button
              type="button"
              onClick={() => setShowUnassign(true)}
              className="inline-flex items-center gap-1.5 border border-rose-500/40 bg-rose-950/40 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-900/50"
            >
              <UserMinus size={12} /> Unassign Rider
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Vehicle Overview Card */}
        <div className="mb-5 border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {vehicle.image_url ? (
                <img src={vehicle.image_url} alt={vehicle.registration_code} className="h-24 w-32 border border-slate-200 object-cover" />
              ) : (
                <div className="flex h-24 w-32 items-center justify-center bg-slate-100 text-slate-400"><Bike size={28} /></div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold text-slate-900">{vehicle.registration_code}</h2>
                  <span className="bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold uppercase text-emerald-700">{vehicle.status}</span>
                  {vehicle.is_immobilized && (
                    <span className="bg-rose-100 px-2 py-0.5 text-[10.5px] font-bold uppercase text-rose-700">Shut Down</span>
                  )}
                </div>
                <div className="mt-1 text-xs text-slate-600">
                  {vehicle.model_name} • Hub/Stand: <strong>{vehicle.stand_name || 'Unassigned'}</strong>
                </div>
                <div className="mt-1 text-xs text-slate-500">
                  Battery ID: {vehicle.battery_id || '—'} • Health: {vehicle.health_score}% • Current Rider:{' '}
                  {activeRental ? (
                    <Link href={`/riders/${activeRental.rider}`} className="font-bold text-emerald-700 hover:underline">
                      {activeRental.rider_name} ({activeRental.rider_phone})
                    </Link>
                  ) : (
                    'None'
                  )}
                </div>
                <div className="mt-1 text-[11px] font-semibold text-slate-500">
                  Added to Fleet:{' '}
                  {new Date(vehicle.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} at{' '}
                  {new Date(vehicle.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-center sm:grid-cols-4">
            <div className="border border-emerald-200 bg-emerald-50 p-3">
              <div className="text-[11px] font-semibold text-emerald-700">Total Rent Revenue</div>
              <div className="mt-1 text-lg font-extrabold text-emerald-600">₹{total_revenue.toLocaleString('en-IN')}</div>
            </div>
            <div className="border border-amber-200 bg-amber-50 p-3">
              <div className="text-[11px] font-semibold text-amber-700">Total Service Spend</div>
              <div className="mt-1 text-lg font-extrabold text-amber-600">₹{total_service_cost.toLocaleString('en-IN')}</div>
            </div>
            <div className="border border-slate-200 bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-600">Net Profit</div>
              <div className={`mt-1 text-lg font-extrabold ${netProfit >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                ₹{netProfit.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="border border-rose-200 bg-rose-50 p-3">
              <div className="text-[11px] font-semibold text-rose-700">Pending Dues</div>
              <div className="mt-1 text-lg font-extrabold text-rose-600">₹{totalDues.toLocaleString('en-IN')}</div>
            </div>
          </div>
        </div>

        {/* TAB 1: CALENDAR VIEW */}
        {historyTab === 'calendar' && calMonth && (() => {
          const y = calMonth.getFullYear();
          const m = calMonth.getMonth();
          const firstDay = new Date(y, m, 1).getDay();
          const daysInMonth = new Date(y, m + 1, 0).getDate();
          const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) => (i < firstDay ? null : i - firstDay + 1));

          const dayKey = (dayNum: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
          const eventsForDay = (dk: string) => ({
            rentals: rentals.filter((r) => (r.start_date || r.created_at).slice(0, 10) === dk),
            services: services.filter((s) => s.created_at.slice(0, 10) === dk),
          });

          return (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <div className="border border-slate-200 bg-white p-4 lg:col-span-2">
                <div className="mb-3 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setCalMonth(new Date(y, m - 1, 1))}
                    className="border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700"
                  >
                    ‹ Prev
                  </button>
                  <div className="text-sm font-extrabold text-slate-900">
                    {calMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                  </div>
                  <button
                    type="button"
                    onClick={() => setCalMonth(new Date(y, m + 1, 1))}
                    className="border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700"
                  >
                    Next ›
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-500">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d} className="py-1.5">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {cells.map((day, idx) => {
                    if (!day) return <div key={`empty-${idx}`} className="h-16 bg-slate-50/50" />;
                    const dk = dayKey(day);
                    const ev = eventsForDay(dk);
                    const isSelected = selectedDay?.date === dk;
                    return (
                      <button
                        key={dk}
                        type="button"
                        onClick={() => setSelectedDay({ date: dk, ...ev })}
                        className={`flex h-16 flex-col items-start justify-between border p-1.5 text-left text-xs ${
                          isSelected ? 'border-2 border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="font-bold text-slate-700">{day}</span>
                        <div className="flex w-full flex-col gap-0.5">
                          {ev.rentals.length > 0 && (
                            <span className="truncate bg-emerald-100 px-1 text-[9px] font-bold text-emerald-800">
                              {ev.rentals.length} Rent
                            </span>
                          )}
                          {ev.services.length > 0 && (
                            <span className="truncate bg-amber-100 px-1 text-[9px] font-bold text-amber-800">
                              {ev.services.length} Work
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border border-slate-200 bg-white p-4">
                <h3 className="mb-3 border-b border-slate-100 pb-2 text-xs font-extrabold uppercase text-slate-700">
                  {selectedDay ? `Activity on ${selectedDay.date}` : 'Click a Day to Inspect'}
                </h3>
                {!selectedDay ? (
                  <p className="text-xs text-slate-400">Select any date on the calendar to inspect rider assignments and service work done.</p>
                ) : (
                  <div className="flex flex-col gap-3 text-xs">
                    {selectedDay.rentals.map((r) => (
                      <div key={`r-${r.id}`} className="border border-emerald-200 bg-emerald-50 p-2.5">
                        <div className="font-bold text-emerald-800">Rental: {r.rider_name}</div>
                        <div className="text-[11px] text-emerald-700">
                          {r.plan_name} • Paid ₹{Number(r.total_paid).toLocaleString('en-IN')}
                        </div>
                      </div>
                    ))}
                    {selectedDay.services.map((s) => (
                      <div key={`s-${s.id}`} className="border border-amber-200 bg-amber-50 p-2.5">
                        <div className="font-bold text-amber-800">Work: {s.service_type}</div>
                        <div className="text-[11px] text-amber-700">
                          Parts: {s.parts_summary || 'None'} • ₹{Number(s.total_amount).toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-amber-700">
                          Tech: {s.completed_by_name ? `@${s.completed_by_name}` : s.assigned_technician_name ? `@${s.assigned_technician_name}` : '—'}
                        </div>
                      </div>
                    ))}
                    {selectedDay.rentals.length === 0 && selectedDay.services.length === 0 && (
                      <div className="text-slate-400">No recorded activity on this date.</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* TAB 2: RIDER ASSIGNMENT HISTORY (WHO RODE & WHEN) */}
        {historyTab === 'riders' && (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Rider</th>
                  <th className="px-4 py-3 font-bold">Plan</th>
                  <th className="px-4 py-3 font-bold">From Date</th>
                  <th className="px-4 py-3 font-bold">To Date</th>
                  <th className="px-4 py-3 font-bold">Paid</th>
                  <th className="px-4 py-3 font-bold">Due</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {rentals.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link href={`/riders/${r.rider}`} className="font-bold text-emerald-700 hover:underline">
                        {r.rider_name}
                      </Link>
                      <div className="text-[11px] text-slate-500">{r.rider_phone || '—'}</div>
                    </td>
                    <td className="px-4 py-3">{r.plan_name || 'Standard'}</td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      {r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : new Date(r.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      {r.end_date ? new Date(r.end_date).toLocaleDateString('en-IN') : 'Currently Active'}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(r.total_paid).toLocaleString('en-IN')}</td>
                    <td className={`px-4 py-3 font-bold ${Number(r.due_amount) > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                      ₹{Number(r.due_amount).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 uppercase">{r.status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openRentInvoiceWindow({
                            receiptNumber: `INV-${r.id}`,
                            date: r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—',
                            riderName: r.rider_name || 'Rider',
                            riderPhone: r.rider_phone || '',
                            vehicleCode: vehicle.registration_code,
                            vehicleModel: vehicle.model_name,
                            planName: r.plan_name || 'Standard Plan',
                            amountPaid: Number(r.total_paid),
                            dueRemaining: Number(r.due_amount || 0),
                            paymentMode: 'Ledger',
                            paymentStatus: r.payment_status,
                          })
                        }
                        className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Printer size={11} /> Invoice
                      </button>
                    </td>
                  </tr>
                ))}
                {rentals.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">No rider has rented this vehicle yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: SERVICE & WORK DONE HISTORY */}
        {historyTab === 'services' && (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Photo</th>
                  <th className="px-4 py-3 font-bold">Work Done &amp; Parts</th>
                  <th className="px-4 py-3 font-bold">Rider</th>
                  <th className="px-4 py-3 font-bold">Tech / Completed By</th>
                  <th className="px-4 py-3 font-bold">Cost</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      {new Date(s.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-2">
                      {s.image_url ? (
                        <img src={s.image_url} alt={s.service_type} className="h-9 w-12 border border-slate-200 object-cover" />
                      ) : (
                        <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400"><Wrench size={13} /></div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{s.service_type}</div>
                      <div className="text-[11px] text-slate-500">Parts: {s.parts_summary || 'None'}</div>
                      {s.notes && <div className="text-[10px] text-slate-400">{s.notes}</div>}
                    </td>
                    <td className="px-4 py-3">{s.rider_name || 'Company'}</td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      <div>Assigned: {s.assigned_technician_name ? `@${s.assigned_technician_name}` : '—'}</div>
                      <div>Fixed: {s.completed_by_name ? `@${s.completed_by_name}` : '—'}</div>
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(s.total_amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 uppercase">{s.status} • {s.payment_status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openServiceInvoiceWindow({
                            receiptNumber: `SVC-${s.id}`,
                            date: new Date(s.created_at).toLocaleDateString('en-IN'),
                            riderName: s.rider_name || 'Company Expense',
                            riderPhone: s.rider_phone || '',
                            vehicleCode: vehicle.registration_code,
                            vehicleModel: vehicle.model_name,
                            planName: s.service_type,
                            laborCost: Number(s.labor_cost),
                            partsCost: Number(s.parts_cost),
                            partsSummary: s.parts_summary,
                            billedTo: s.billed_to,
                            technicianName: s.assigned_technician_name,
                            completedByName: s.completed_by_name,
                            amountPaid: s.payment_status === 'paid' ? Number(s.total_amount) : Number(s.parts_paid_amount || 0),
                            dueRemaining: s.payment_status === 'paid' ? 0 : Math.max(0, Number(s.total_amount) - Number(s.parts_paid_amount || 0)),
                            paymentMode: s.payment_mode,
                            paymentStatus: s.payment_status,
                            remarks: s.notes,
                          })
                        }
                        className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Printer size={11} /> Invoice
                      </button>
                    </td>
                  </tr>
                ))}
                {services.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">No service work recorded for this vehicle yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Vehicle Modal */}
      {showEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-extrabold text-slate-900">Edit Vehicle — {vehicle.registration_code}</h3>
              <button type="button" onClick={() => setShowEdit(false)} className="text-slate-500"><X size={16} /></button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex flex-col gap-3 p-5 text-xs">
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Model</label>
                <input required value={editForm.model_name} onChange={(e) => setEditForm({ ...editForm, model_name: e.target.value })} className="w-full border border-slate-300 px-3 py-2" />
              </div>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Status</label>
                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value })} className="w-full border border-slate-300 bg-white px-3 py-2">
                  <option value="available">Available</option>
                  <option value="rented">Rented</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="retired">Retired</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Stand / Hub</label>
                <select value={editForm.stand} onChange={(e) => setEditForm({ ...editForm, stand: e.target.value })} className="w-full border border-slate-300 bg-white px-3 py-2">
                  <option value="">Unassigned</option>
                  {stands.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Battery ID</label>
                <input value={editForm.battery_id} onChange={(e) => setEditForm({ ...editForm, battery_id: e.target.value })} className="w-full border border-slate-300 px-3 py-2" />
              </div>
              <button type="submit" className="bg-emerald-500 py-2.5 font-bold text-white hover:bg-emerald-600">Save Changes</button>
            </form>
          </div>
        </div>
      )}

      {/* Unassign Rider Modal */}
      {showUnassign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-extrabold text-slate-900">Unassign Rider — {vehicle.registration_code}</h3>
              <button type="button" onClick={() => setShowUnassign(false)} className="text-slate-500"><X size={16} /></button>
            </div>
            <form onSubmit={handleUnassign} className="flex flex-col gap-3 p-5 text-xs">
              <p className="text-slate-600">Specify the exact return date/time to close the active rental contract and mark this vehicle available.</p>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Return Date &amp; Time</label>
                <input required type="datetime-local" value={unassignDate} onChange={(e) => setUnassignDate(e.target.value)} className="w-full border border-slate-300 px-3 py-2" />
              </div>
              <button type="submit" className="bg-red-600 py-2.5 font-bold text-white hover:bg-red-700">Confirm Return &amp; Unassign</button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function VehicleDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading vehicle...</div>}>
      <VehicleDetailInner />
    </Suspense>
  );
}
