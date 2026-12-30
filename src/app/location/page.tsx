'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Navigation,
  MapPin,
  Power,
  RefreshCw,
  Search,
  AlertTriangle,
  Bike,
  Compass,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { Vehicle } from '@/types/fleet';

function getDisplayCoords(v: Vehicle) {
  const baseLat = v.latitude ?? 28.6139;
  const baseLng = v.longitude ?? 77.209;
  const isDefault = Math.abs(baseLat - 28.6139) < 0.0001 && Math.abs(baseLng - 77.209) < 0.0001;
  if (!isDefault) return { lat: baseLat, lng: baseLng };
  // Spread vehicles cleanly around the hub center when GPS hardware hasn't reported custom coordinates
  const angle = (v.id * 137.5 * Math.PI) / 180;
  const radius = 0.004 + ((v.id % 6) * 0.0025);
  return {
    lat: Number((baseLat + Math.sin(angle) * radius).toFixed(5)),
    lng: Number((baseLng + Math.cos(angle) * radius).toFixed(5)),
  };
}

export default function CurrentLocationPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'all' | 'dues' | 'rental_dues'>('all');
  const [mapMode, setMapMode] = useState<'osm' | 'grid'>('osm');
  const [search, setSearch] = useState('');
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    apiFetch<Vehicle[]>('/vehicles/')
      .then((list) => {
        setVehicles(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      })
      .catch(() => setVehicles([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleToggleShutdown = async (v: Vehicle, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setTogglingId(v.id);
    try {
      const updated = await apiFetch<Vehicle>(`/vehicles/${v.id}/toggle_shutdown/`, {
        method: 'POST',
        body: JSON.stringify({ is_immobilized: !v.is_immobilized }),
      });
      setVehicles((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } finally {
      setTogglingId(null);
    }
  };

  const duesVehicles = vehicles.filter((v) => Number(v.total_due_amount || 0) > 0);
  const rentalDuesVehicles = vehicles.filter((v) => Number(v.rental_due_amount || 0) > 0);
  const immobilizedCount = vehicles.filter((v) => v.is_immobilized).length;

  const visibleVehicles = vehicles.filter((v) => {
    if (sidebarTab === 'dues' && Number(v.total_due_amount || 0) <= 0) return false;
    if (sidebarTab === 'rental_dues' && Number(v.rental_due_amount || 0) <= 0) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        v.registration_code.toLowerCase().includes(q) ||
        (v.active_rider_name || '').toLowerCase().includes(q) ||
        (v.stand_name || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedVehicle = vehicles.find((v) => v.id === selectedId) || visibleVehicles[0] || null;
  const selectedCoords = selectedVehicle ? getDisplayCoords(selectedVehicle) : { lat: 28.6139, lng: 77.209 };

  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${selectedCoords.lng - 0.02}%2C${selectedCoords.lat - 0.015}%2C${selectedCoords.lng + 0.02}%2C${selectedCoords.lat + 0.015}&layer=mapnik&marker=${selectedCoords.lat}%2C${selectedCoords.lng}`;

  // Normalize coordinates for Fleet Pin Grid
  const allCoords = vehicles.map((v) => ({ v, ...getDisplayCoords(v) }));
  const minLat = Math.min(...allCoords.map((c) => c.lat), 28.60);
  const maxLat = Math.max(...allCoords.map((c) => c.lat), 28.63);
  const minLng = Math.min(...allCoords.map((c) => c.lng), 77.19);
  const maxLng = Math.max(...allCoords.map((c) => c.lng), 77.23);

  return (
    <AppShell noPadding>
      {/* Top Navbar */}
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          <button
            type="button"
            onClick={() => setMapMode('osm')}
            className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
              mapMode === 'osm' ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
            }`}
          >
            <Navigation size={15} />
            <span>Live Map</span>
          </button>
          <button
            type="button"
            onClick={() => setMapMode('grid')}
            className={`flex h-full items-center gap-2 whitespace-nowrap px-5 text-[13px] ${
              mapMode === 'grid' ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
            }`}
          >
            <Compass size={15} />
            <span>All Fleet Pins ({vehicles.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3 px-4">
          <span className="hidden text-xs font-semibold text-slate-300 sm:inline">
            Shut Down: <strong className="text-rose-400">{immobilizedCount}</strong> / {vehicles.length}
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

      {/* Main Layout: Center Map + Right Vehicle Sidebar */}
      <div className="grid min-h-[calc(100vh-110px)] grid-cols-1 lg:grid-cols-12">
        {/* Center Map Area */}
        <div className="flex flex-col bg-slate-100 lg:col-span-8">
          {/* Selected Vehicle Telemetry Bar */}
          {selectedVehicle && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
              <div className="flex items-center gap-3">
                <div className={`p-2 ${selectedVehicle.is_immobilized ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Link href={`/fleet/${selectedVehicle.id}`} className="text-sm font-extrabold text-slate-900 hover:text-emerald-600 hover:underline">
                      {selectedVehicle.registration_code}
                    </Link>
                    <span className="text-xs text-slate-500">• {selectedVehicle.model_name}</span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                        selectedVehicle.is_immobilized ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {selectedVehicle.is_immobilized ? 'Shut Down' : 'Power Active'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Rider: <strong className="text-slate-700">{selectedVehicle.active_rider_name || 'Unassigned'}</strong> •
                    GPS: {selectedCoords.lat}, {selectedCoords.lng} • Hub: {selectedVehicle.stand_name || '—'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                disabled={togglingId === selectedVehicle.id}
                onClick={() => handleToggleShutdown(selectedVehicle)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white ${
                  selectedVehicle.is_immobilized ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                <Power size={13} />
                {togglingId === selectedVehicle.id
                  ? 'Updating...'
                  : selectedVehicle.is_immobilized
                    ? 'Restore Power'
                    : 'Shut Down Vehicle'}
              </button>
            </div>
          )}

          {/* Map Canvas */}
          <div className="relative flex-1 bg-slate-200">
            {mapMode === 'osm' ? (
              <iframe
                title="Vehicle Live Map"
                src={osmUrl}
                className="h-full min-h-[480px] w-full border-0"
              />
            ) : (
              <div className="relative h-full min-h-[480px] w-full overflow-hidden bg-slate-900 p-6">
                {/* Grid overlay */}
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, #334155 1px, transparent 1px), linear-gradient(to bottom, #334155 1px, transparent 1px)',
                    backgroundSize: '40px 40px',
                  }}
                />
                <div className="relative z-10 mb-3 flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold uppercase tracking-wider">Fleet Coordinate Radar</span>
                  <div className="flex items-center gap-4 text-[11px]">
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-emerald-400" /> Active</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-amber-400" /> Dues Pending</span>
                    <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 bg-rose-500" /> Shut Down</span>
                  </div>
                </div>
                <div className="relative h-[420px] w-full border border-slate-700 bg-slate-800/60">
                  {allCoords.map(({ v, lat, lng }) => {
                    const leftPct = maxLng === minLng ? 50 : 8 + ((lng - minLng) / (maxLng - minLng)) * 84;
                    const topPct = maxLat === minLat ? 50 : 88 - ((lat - minLat) / (maxLat - minLat)) * 76;
                    const hasDues = Number(v.total_due_amount || 0) > 0;
                    const isSelected = selectedVehicle?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedId(v.id)}
                        style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 border px-2 py-1 text-[10px] font-extrabold shadow transition ${
                          v.is_immobilized
                            ? 'border-rose-300 bg-rose-600 text-white'
                            : hasDues
                              ? 'border-amber-200 bg-amber-400 text-slate-900'
                              : 'border-emerald-200 bg-emerald-500 text-white'
                        } ${isSelected ? 'z-20 scale-110 ring-2 ring-white' : 'z-10 opacity-90 hover:opacity-100'}`}
                      >
                        {v.registration_code}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: All Vehicles + All / Dues / Rental Dues + Shutdown Toggle */}
        <div className="flex flex-col border-l border-slate-200 bg-white lg:col-span-4">
          {/* Sidebar Tabs */}
          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
            {[
              { id: 'all', label: `All (${vehicles.length})` },
              { id: 'dues', label: `Dues (${duesVehicles.length})` },
              { id: 'rental_dues', label: `Rental Dues (${rentalDuesVehicles.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSidebarTab(t.id as typeof sidebarTab)}
                className={`border-b-2 py-3 text-xs font-bold ${
                  sidebarTab === t.id
                    ? 'border-emerald-500 bg-white text-emerald-600'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="border-b border-slate-200 p-3">
            <div className="relative">
              <Search size={13} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search vehicle, rider, hub..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Vehicle List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loading ? (
              <div className="p-6 text-center text-xs text-slate-400">Loading vehicles...</div>
            ) : visibleVehicles.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                <Bike size={22} className="mx-auto mb-2 text-slate-300" />
                No vehicles match this filter.
              </div>
            ) : (
              visibleVehicles.map((v) => {
                const isSelected = selectedVehicle?.id === v.id;
                const rentalDue = Number(v.rental_due_amount || 0);
                const totalDue = Number(v.total_due_amount || 0);
                return (
                  <div
                    key={v.id}
                    onClick={() => setSelectedId(v.id)}
                    className={`cursor-pointer p-3.5 transition ${
                      isSelected ? 'border-l-4 border-l-emerald-500 bg-emerald-50/40' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-900">{v.registration_code}</span>
                          <span className="bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                            {v.status}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {v.active_rider_name || 'No Active Rider'} • {v.stand_name || 'No Hub'}
                        </div>
                      </div>

                      {/* Shutdown Toggle Bar */}
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(v.is_immobilized)}
                        disabled={togglingId === v.id}
                        onClick={(e) => handleToggleShutdown(v, e)}
                        title={v.is_immobilized ? 'Click to restore vehicle power' : 'Click to shut down vehicle'}
                        className="flex items-center gap-1.5"
                      >
                        <span className={`text-[10px] font-bold uppercase ${v.is_immobilized ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {v.is_immobilized ? 'OFF' : 'ON'}
                        </span>
                        <span
                          className={`relative inline-flex h-5 w-9 items-center border transition ${
                            v.is_immobilized ? 'border-rose-600 bg-rose-600' : 'border-emerald-500 bg-emerald-500'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 bg-white transition ${
                              v.is_immobilized ? 'translate-x-0.5' : 'translate-x-4.5'
                            }`}
                          />
                        </span>
                      </button>
                    </div>

                    {(totalDue > 0 || rentalDue > 0) && (
                      <div className="mt-2 flex items-center justify-between bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800">
                        <span className="inline-flex items-center gap-1">
                          <AlertTriangle size={11} className="text-amber-600" />
                          Rental Due: ₹{rentalDue.toLocaleString('en-IN')}
                        </span>
                        <span>Total Due: ₹{totalDue.toLocaleString('en-IN')}</span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
