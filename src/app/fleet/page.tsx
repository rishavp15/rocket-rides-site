'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bike, CheckCircle, AlertTriangle, Wrench, Plus, RefreshCw, Upload, Search, Pencil, Trash2 } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { Vehicle, Stand } from '@/types/fleet';

export default function VehiclesPage() {
  const [filter, setFilter] = useState<'all' | 'available' | 'rented' | 'maintenance'>('all');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stands, setStands] = useState<Stand[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [hubAllocation, setHubAllocation] = useState<Record<string, number>>({});
  const [gallery, setGallery] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'models' | 'units'>('models');

  const [newVehicle, setNewVehicle] = useState({
    registration_code: '',
    model_name: 'Rocket EV Pro',
    battery_id: '',
    stand: '',
    status: 'available',
    image_url: '',
  });

  const loadAll = async () => {
    const [v, s] = await Promise.all([
      apiFetch<Vehicle[]>('/vehicles/').catch(() => []),
      apiFetch<Stand[]>('/stands/').catch(() => []),
    ]);
    const uniqueVehicles = Array.from(new Map(v.map((item) => [item.id, item])).values());
    setVehicles(uniqueVehicles);
    setStands(s);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleVehicleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl) return;
        setGallery((prev) => [...prev, dataUrl]);
        setNewVehicle((prev) => ({ ...prev, image_url: prev.image_url || dataUrl }));
      };
      reader.readAsDataURL(file);
    });
  };

  const getNextVehicleCode = () => {
    const nums = vehicles
      .map((v) => {
        const m = v.registration_code.match(/(\d+)$/);
        return m ? Number(m[1]) : 0;
      })
      .filter((n) => n > 0);
    const next = (nums.length > 0 ? Math.max(...nums) : vehicles.length) + 1;
    return `RR${String(next).padStart(3, '0')}`;
  };

  const handleStandChange = async (vehicleId: number, standId: string) => {
    await apiFetch(`/vehicles/${vehicleId}/`, {
      method: 'PATCH',
      body: JSON.stringify({ stand: standId ? Number(standId) : null }),
    }).catch(() => null);
    loadAll();
  };

  const handleDeleteVehicle = async (id: number) => {
    if (!window.confirm('Delete this vehicle? This cannot be undone.')) return;
    await apiFetch(`/vehicles/${id}/`, { method: 'DELETE' }).catch(() => null);
    loadAll();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...newVehicle, stand: newVehicle.stand || null };
    if (editingId) {
      await apiFetch(`/vehicles/${editingId}/`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setEditingId(null);
    } else if (quantity > 1) {
      const baseCode = newVehicle.registration_code.trim();
      const standQueue: (string | null)[] = [];
      for (const s of stands) {
        const count = Number(hubAllocation[String(s.id)] || 0);
        for (let i = 0; i < count; i++) standQueue.push(String(s.id));
      }
      const match = baseCode.match(/^(.*?)(\d+)$/);
      const padLen = Math.max(2, String(quantity).length);
      for (let i = 1; i <= quantity; i++) {
        const code = match
          ? `${match[1]}${String(Number(match[2]) + i - 1).padStart(match[2].length, '0')}`
          : `${baseCode}-${String(i).padStart(padLen, '0')}`;
        const assignedStand = standQueue[i - 1] ?? (newVehicle.stand || null);
        await apiFetch('/vehicles/', {
          method: 'POST',
          body: JSON.stringify({
            ...newVehicle,
            registration_code: code,
            stand: assignedStand,
          }),
        });
      }
    } else {
      await apiFetch('/vehicles/', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    }
    setNewVehicle({ registration_code: '', model_name: 'Rocket EV Pro', battery_id: '', stand: '', status: 'available', image_url: '' });
    setQuantity(1);
    setHubAllocation({});
    setShowAdd(false);
    loadAll();
  };

  const visible = vehicles.filter((v) => {
    if (filter !== 'all' && v.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        v.registration_code.toLowerCase().includes(q) ||
        v.model_name.toLowerCase().includes(q) ||
        (v.stand_name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900 pr-6">
        <div className="flex h-full items-stretch overflow-x-auto">
          {[
            { id: 'all', label: `All Vehicles (${vehicles.length})`, icon: <Bike size={15} /> },
            { id: 'available', label: `Available (${vehicles.filter((v) => v.status === 'available').length})`, icon: <CheckCircle size={15} /> },
            { id: 'rented', label: `On Rent (${vehicles.filter((v) => v.status === 'rented').length})`, icon: <AlertTriangle size={15} /> },
            { id: 'maintenance', label: `Maintenance (${vehicles.filter((v) => v.status === 'maintenance').length})`, icon: <Wrench size={15} /> },
          ].map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id as typeof filter)}
                className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
                  active ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
                }`}
              >
                {t.icon}
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadAll}
            className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <RefreshCw size={13} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setNewVehicle({ registration_code: getNextVehicleCode(), model_name: 'Rocket EV Pro', battery_id: '', stand: '', status: 'available', image_url: '' });
              setShowAdd((p) => !p);
            }}
            className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
          >
            <Plus size={14} /> Add Vehicle
          </button>
        </div>
      </div>

      <div className="p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-72">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search reg code, model, stand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
            />
          </div>
          <div className="inline-flex border border-slate-300 bg-white">
            <button
              type="button"
              onClick={() => setViewMode('models')}
              className={`px-3 py-1.5 text-xs font-bold ${viewMode === 'models' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              Models Only
            </button>
            <button
              type="button"
              onClick={() => setViewMode('units')}
              className={`px-3 py-1.5 text-xs font-bold ${viewMode === 'units' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              All Units ({visible.length})
            </button>
          </div>
        </div>
        {showAdd && (
          <form onSubmit={handleCreate} className="mb-5 border border-slate-200 bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-6">
              <input required placeholder="Vehicle ID (e.g. RR001)" value={newVehicle.registration_code} onChange={(e) => setNewVehicle({ ...newVehicle, registration_code: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <input placeholder="Model Name" value={newVehicle.model_name} onChange={(e) => setNewVehicle({ ...newVehicle, model_name: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              {!editingId && (
                <input
                  type="number"
                  min={1}
                  max={200}
                  placeholder="Qty (e.g. 10)"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  className="border border-slate-300 px-3 py-2 text-xs"
                  title="Number of vehicles under this ID"
                />
              )}
              <select value={newVehicle.stand} onChange={(e) => setNewVehicle({ ...newVehicle, stand: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                <option value="">{quantity > 1 ? 'Default / Remaining Hub' : 'Select Stand'}</option>
                {stands.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <div className="flex items-center gap-1.5">
                <label className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                  <Upload size={13} />
                  <span>{gallery.length > 0 ? `${gallery.length} Photo(s)` : 'Vehicle Photos'}</span>
                  <input type="file" accept="image/*" multiple onChange={handleVehicleImage} className="hidden" />
                </label>
                {gallery.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setGallery([]);
                      setNewVehicle((prev) => ({ ...prev, image_url: '' }));
                    }}
                    className="border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <button type="submit" className="flex-1 bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">
                  {editingId ? 'Update Vehicle' : quantity > 1 ? `Create ${quantity} Vehicles` : 'Save Vehicle'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => handleDeleteVehicle(editingId)}
                    className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100"
                  >
                    <Trash2 size={12} /> Delete
                  </button>
                )}
              </div>
            </div>
            {gallery.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                {gallery.map((img, idx) => {
                  const isMain = newVehicle.image_url === img;
                  return (
                    <div key={idx} className={`relative border p-1 ${isMain ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                      <img src={img} alt={`Vehicle ${idx + 1}`} className="h-14 w-20 object-cover" />
                      <div className="mt-1 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() => setNewVehicle((prev) => ({ ...prev, image_url: img }))}
                          className={`px-1.5 py-0.5 text-[10px] font-bold ${isMain ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                        >
                          {isMain ? 'Main' : 'Set Main'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const next = gallery.filter((_, i) => i !== idx);
                            setGallery(next);
                            if (isMain) setNewVehicle((prev) => ({ ...prev, image_url: next[0] || '' }));
                          }}
                          className="bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 hover:bg-rose-100"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {!editingId && quantity > 1 && stands.length > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <div className="mb-2 text-[11px] font-bold text-slate-600">
                  Divide {quantity} units across Hubs (will create {newVehicle.registration_code || 'ID'}-01 to {newVehicle.registration_code || 'ID'}-{String(quantity).padStart(Math.max(2, String(quantity).length), '0')}):
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {stands.map((s) => (
                    <label key={s.id} className="flex items-center justify-between gap-2 border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                      <span className="truncate font-semibold text-slate-700">{s.name}</span>
                      <input
                        type="number"
                        min={0}
                        max={quantity}
                        value={hubAllocation[String(s.id)] ?? 0}
                        onChange={(e) => setHubAllocation((prev) => ({ ...prev, [String(s.id)]: Math.max(0, Number(e.target.value) || 0) }))}
                        className="w-16 border border-slate-300 bg-white px-2 py-1 text-right text-xs"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}

        {viewMode === 'models' ? (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Photo</th>
                  <th className="px-4 py-3 font-bold">Vehicle Model</th>
                  <th className="px-4 py-3 font-bold">Total Units</th>
                  <th className="px-4 py-3 font-bold">Available / Rented</th>
                  <th className="px-4 py-3 font-bold">Hub Distribution</th>
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(
                  visible.reduce<Record<string, Vehicle[]>>((acc, v) => {
                    const key = v.model_name || 'Unknown Model';
                    (acc[key] = acc[key] || []).push(v);
                    return acc;
                  }, {})
                ).map(([modelName, items]) => {
                  const photo = items.find((i) => i.image_url)?.image_url;
                  const avail = items.filter((i) => i.status === 'available').length;
                  const rented = items.filter((i) => i.status === 'rented').length;
                  const hubCounts = items.reduce<Record<string, number>>((h, i) => {
                    const name = i.stand_name || 'Unassigned';
                    h[name] = (h[name] || 0) + 1;
                    return h;
                  }, {});
                  return (
                    <tr key={modelName} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-3">
                        {photo ? (
                          <img src={photo} alt={modelName} className="h-9 w-12 border border-slate-200 object-cover" />
                        ) : (
                          <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400">
                            <Bike size={15} />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">{modelName}</td>
                      <td className="px-4 py-3 font-bold text-slate-800">{items.length}</td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="font-semibold text-emerald-700">{avail} Avail</span> • {rented} Rented
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-600">
                        {Object.entries(hubCounts).map(([hName, cnt]) => `${hName}: ${cnt}`).join(' | ')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSearch(modelName);
                            setViewMode('units');
                          }}
                          className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil size={11} /> Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-bold">Photo</th>
                <th className="px-4 py-3 font-bold">Reg Code</th>
                <th className="px-4 py-3 font-bold">Model</th>
                <th className="px-4 py-3 font-bold">Stand</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((v) => (
                <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-2">
                    {v.image_url ? (
                      <img src={v.image_url} alt={v.registration_code} className="h-9 w-12 border border-slate-200 object-cover" />
                    ) : (
                      <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400"><Bike size={15} /></div>
                    )}
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-700">
                    <Link href={`/fleet/${v.id}`} className="hover:underline">{v.registration_code}</Link>
                  </td>
                  <td className="px-4 py-3">{v.model_name}</td>
                  <td className="px-4 py-3">
                    <select
                      value={v.stand ? String(v.stand) : ''}
                      onChange={(e) => handleStandChange(v.id, e.target.value)}
                      className="border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800"
                    >
                      <option value="">Unassigned</option>
                      {stands.map((s) => (
                        <option key={s.id} value={String(s.id)}>{s.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 uppercase">{v.status}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(v.id);
                        setNewVehicle({
                          registration_code: v.registration_code,
                          model_name: v.model_name,
                          battery_id: v.battery_id || '',
                          stand: v.stand ? String(v.stand) : '',
                          status: v.status,
                          image_url: v.image_url || '',
                        });
                        setShowAdd(true);
                      }}
                      className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Pencil size={11} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">No vehicles found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </AppShell>
  );
}
