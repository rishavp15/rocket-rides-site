'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Bike,
  Users,
  DollarSign,
  AlertTriangle,
  RefreshCw,
  Plus,
  ExternalLink,
  Upload,
  Phone,
  Pencil,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { StandOverview } from '@/types/fleet';

export default function HubsPage() {
  const [hubs, setHubs] = useState<StandOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newHub, setNewHub] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    google_maps_url: '',
    image_url: '',
    capacity: '20',
  });
  const [tab, setTab] = useState<'all' | 'active_dues' | 'stands_list'>('all');

  const load = () => {
    setLoading(true);
    apiFetch<StandOverview[]>('/stands/overview/')
      .then(setHubs)
      .catch(() => setHubs([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleHubImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewHub((prev) => ({ ...prev, image_url: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleSaveHub = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...newHub, capacity: Number(newHub.capacity || 20) };
    if (editingId) {
      await apiFetch(`/stands/${editingId}/`, { method: 'PATCH', body: JSON.stringify(payload) });
      setEditingId(null);
    } else {
      await apiFetch('/stands/', { method: 'POST', body: JSON.stringify(payload) });
    }
    setNewHub({ name: '', city: '', address: '', phone: '', google_maps_url: '', image_url: '', capacity: '20' });
    setShowAdd(false);
    load();
  };

  const visibleHubs = tab === 'active_dues' ? hubs.filter((h) => h.dues > 0) : hubs;

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          {[
            { id: 'all', label: `All Hubs (${hubs.length})`, icon: <MapPin size={15} /> },
            { id: 'active_dues', label: 'Hubs With Dues', icon: <AlertTriangle size={15} /> },
            { id: 'stands_list', label: 'Stands Directory', icon: <Bike size={15} /> },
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
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setNewHub({ name: '', city: '', address: '', phone: '', google_maps_url: '', image_url: '', capacity: '20' });
              setShowAdd((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
          >
            <Plus size={13} /> Add Hub
          </button>
        </div>
      </div>

      <div className="p-6">
        {showAdd && (
          <form onSubmit={handleSaveHub} className="mb-5 grid grid-cols-1 gap-3 border border-slate-200 bg-white p-4 sm:grid-cols-4">
            <input required placeholder="Hub / Stand Name *" value={newHub.name} onChange={(e) => setNewHub({ ...newHub, name: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <input placeholder="City" value={newHub.city} onChange={(e) => setNewHub({ ...newHub, city: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <input placeholder="Hub Mobile Number" value={newHub.phone} onChange={(e) => setNewHub({ ...newHub, phone: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <input type="number" placeholder="Capacity" value={newHub.capacity} onChange={(e) => setNewHub({ ...newHub, capacity: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <input placeholder="Full Address" value={newHub.address} onChange={(e) => setNewHub({ ...newHub, address: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs sm:col-span-2" />
            <input placeholder="Google Maps Location URL (https://maps.google.com/...)" value={newHub.google_maps_url} onChange={(e) => setNewHub({ ...newHub, google_maps_url: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            <label className="flex cursor-pointer items-center justify-center gap-1.5 border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
              <Upload size={13} />
              <span>{newHub.image_url ? 'Hub Photo Selected' : 'Upload Hub Photo'}</span>
              <input type="file" accept="image/*" onChange={handleHubImage} className="hidden" />
            </label>
            <div className="flex justify-end gap-2 sm:col-span-4">
              <button
                type="button"
                onClick={() => {
                  setShowAdd(false);
                  setEditingId(null);
                }}
                className="border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button type="submit" className="bg-emerald-500 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-600">
                {editingId ? 'Update Hub' : 'Save Hub'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">Loading hubs...</div>
        ) : visibleHubs.length === 0 ? (
          <div className="border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
            No hubs found.
          </div>
        ) : tab === 'stands_list' ? (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Photo</th>
                  <th className="px-4 py-3 font-bold">Stand Name</th>
                  <th className="px-4 py-3 font-bold">Mobile</th>
                  <th className="px-4 py-3 font-bold">City &amp; Address</th>
                  <th className="px-4 py-3 font-bold">Google Maps</th>
                  <th className="px-4 py-3 font-bold">Vehicles</th>
                  <th className="px-4 py-3 text-right font-bold">Portal</th>
                </tr>
              </thead>
              <tbody>
                {hubs.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100">
                    <td className="px-4 py-2">
                      {s.image_url ? (
                        <img src={s.image_url} alt={s.name} className="h-9 w-12 border border-slate-200 object-cover" />
                      ) : (
                        <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400"><MapPin size={14} /></div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{s.name}</td>
                    <td className="px-4 py-3">{s.phone || '—'}</td>
                    <td className="px-4 py-3 text-slate-500">{s.city || '—'} {s.address ? `• ${s.address}` : ''}</td>
                    <td className="px-4 py-3">
                      {s.google_maps_url ? (
                        <a href={s.google_maps_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:underline">
                          <ExternalLink size={11} /> Open Map
                        </a>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{s.total_vehicles} / {s.capacity}</td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/hub/${s.id}`} className="bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white">
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {visibleHubs.map((h) => (
              <div key={h.id} className="border border-slate-200 bg-white p-5">
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {h.image_url ? (
                      <img src={h.image_url} alt={h.name} className="h-14 w-20 border border-slate-200 object-cover" />
                    ) : (
                      <div className="flex h-14 w-20 items-center justify-center bg-emerald-50 text-emerald-600">
                        <MapPin size={20} />
                      </div>
                    )}
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">{h.name}</h2>
                      <div className="text-xs text-slate-500">{h.city || 'City'} • Capacity {h.capacity}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
                        <span className="inline-flex items-center gap-1"><Phone size={11} /> {h.phone || 'No mobile'}</span>
                        {h.google_maps_url && (
                          <a href={h.google_maps_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline">
                            <ExternalLink size={11} /> Google Maps
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(h.id);
                        setNewHub({
                          name: h.name,
                          city: h.city || '',
                          address: h.address || '',
                          phone: h.phone || '',
                          google_maps_url: h.google_maps_url || '',
                          image_url: h.image_url || '',
                          capacity: String(h.capacity),
                        });
                        setShowAdd(true);
                      }}
                      className="border border-slate-300 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                      title="Edit Hub"
                    >
                      <Pencil size={12} />
                    </button>
                    <span className="bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700">
                      {h.total_vehicles} Vehicles
                    </span>
                  </div>
                </div>

                <div className="mb-4 grid grid-cols-3 gap-2 text-center">
                  <div className="border border-emerald-200 bg-emerald-50 p-2.5">
                    <div className="text-[11px] font-semibold text-emerald-700">Available</div>
                    <div className="text-lg font-extrabold tabular-nums text-emerald-600">{h.available_vehicles}</div>
                  </div>
                  <div className="border border-sky-200 bg-sky-50 p-2.5">
                    <div className="text-[11px] font-semibold text-sky-700">On Rent</div>
                    <div className="text-lg font-extrabold tabular-nums text-sky-600">{h.rented_vehicles}</div>
                  </div>
                  <div className="border border-amber-200 bg-amber-50 p-2.5">
                    <div className="text-[11px] font-semibold text-amber-700">Service</div>
                    <div className="text-lg font-extrabold tabular-nums text-amber-600">{h.maintenance_vehicles}</div>
                  </div>
                </div>

                <div className="mb-4 grid grid-cols-2 gap-3 border-t border-b border-slate-100 py-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-500"><DollarSign size={13} className="text-emerald-600" /> Hub Revenue</span>
                    <span className="font-extrabold tabular-nums text-emerald-600">₹{h.revenue.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-500"><AlertTriangle size={13} className="text-red-500" /> Hub Dues</span>
                    <span className="font-extrabold tabular-nums text-red-600">₹{h.dues.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-500"><Bike size={13} /> Active Rentals</span>
                    <span className="font-bold tabular-nums text-slate-900">{h.active_rentals}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-slate-500"><Users size={13} /> Pre-Bookings</span>
                    <span className="font-bold tabular-nums text-slate-900">{h.pre_bookings}</span>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">Assigned Staff</div>
                  {h.staff.length === 0 ? (
                    <span className="text-xs text-slate-400">No staff assigned to this hub.</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {h.staff.map((st) => (
                        <span key={st.id} className="border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                          @{st.user__username} ({st.role})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-[11px] font-semibold text-slate-400">Portal URL: /hub/{h.id}</span>
                  <Link
                    href={`/hub/${h.id}`}
                    className="inline-flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <ExternalLink size={12} /> Open Hub Portal
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
