'use client';

import React, { useEffect, useState } from 'react';
import { Smartphone, Plus, ArrowUp, ArrowDown, Trash2, CheckCircle, RotateCcw } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';

interface SduiSection {
  id: string;
  type: string;
  visible: boolean;
  position: number;
  props: { title?: string; subtitle?: string; layout?: string };
}

interface LayoutRecord {
  id: number;
  version: number;
  screen: string;
  status: 'draft' | 'published' | 'archived';
  sections_json: SduiSection[];
  published_at: string | null;
}

const SECTION_TYPES = [
  'banner_carousel',
  'promotional_banner',
  'vehicle_categories',
  'vehicle_list',
  'vertical_vehicle_list',
  'featured_vehicles',
  'nearby_hubs',
  'rental_offers',
  'referral_cashback',
  'promo_info_card',
  'announcement_section',
  'section_heading',
];

export default function HomepageBuilderPage() {
  const [layouts, setLayouts] = useState<LayoutRecord[]>([]);
  const [sections, setSections] = useState<SduiSection[]>([
    { id: 'hero_banner', type: 'banner_carousel', visible: true, position: 1, props: { title: 'Ride Electric', subtitle: 'Zero fuel, instant hub pickup' } },
    { id: 'vehicle_categories', type: 'vehicle_categories', visible: true, position: 2, props: { title: 'Choose Your Ride' } },
    { id: 'available_vehicles', type: 'vehicle_list', visible: true, position: 3, props: { title: 'Available Scooters', layout: 'horizontal' } },
    { id: 'nearby_hubs', type: 'nearby_hubs', visible: true, position: 4, props: { title: 'Nearby Hubs' } },
  ]);
  const [newType, setNewType] = useState('vehicle_list');
  const [newTitle, setNewTitle] = useState('');
  const [msg, setMsg] = useState('');

  const loadLayouts = async () => {
    const data = await apiFetch<LayoutRecord[]>('/homepage-layouts/').catch(() => []);
    setLayouts(data);
    const active = data.find((l) => l.status === 'published') || data[0];
    if (active && Array.isArray(active.sections_json) && active.sections_json.length > 0) {
      setSections(active.sections_json);
    }
  };

  useEffect(() => {
    loadLayouts();
  }, []);

  const addSection = () => {
    setSections((prev) => [
      ...prev,
      {
        id: `${newType}_${Date.now()}`,
        type: newType,
        visible: true,
        position: prev.length + 1,
        props: { title: newTitle || newType.replace('_', ' ') },
      },
    ]);
    setNewTitle('');
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    setSections(copy.map((s, i) => ({ ...s, position: i + 1 })));
  };

  const handlePublishNew = async () => {
    const nextVersion = (layouts.reduce((m, l) => Math.max(m, l.version), 0) || 0) + 1;
    const created = await apiFetch<LayoutRecord>('/homepage-layouts/', {
      method: 'POST',
      body: JSON.stringify({
        version: nextVersion,
        screen: 'home',
        status: 'draft',
        sections_json: sections.map((s, i) => ({ ...s, position: i + 1 })),
      }),
    });
    await apiFetch(`/homepage-layouts/${created.id}/publish/`, { method: 'POST' });
    setMsg(`Published v${nextVersion} to mobile app!`);
    setTimeout(() => setMsg(''), 3000);
    loadLayouts();
  };

  const handleRollback = async (id: number, version: number) => {
    await apiFetch(`/homepage-layouts/${id}/rollback/`, { method: 'POST' });
    setMsg(`Rolled back to v${version}`);
    setTimeout(() => setMsg(''), 3000);
    loadLayouts();
  };

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-center justify-between border-b border-slate-800 bg-slate-900 px-6">
        <div className="flex items-center gap-2 text-[13px] font-bold text-white">
          <Smartphone size={16} className="text-emerald-400" />
          <span>App Management — Homepage Builder (SDUI)</span>
        </div>
        <button
          type="button"
          onClick={handlePublishNew}
          className="inline-flex items-center gap-1.5 bg-emerald-500 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
        >
          <CheckCircle size={14} /> Publish to App
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {msg && (
            <div className="mb-4 border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
              {msg}
            </div>
          )}

          <div className="mb-4 flex flex-wrap gap-2 border border-slate-200 bg-white p-4">
            <select value={newType} onChange={(e) => setNewType(e.target.value)} className="border border-slate-300 bg-white px-3 py-2 text-xs">
              {SECTION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <input
              placeholder="Section Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="flex-1 border border-slate-300 px-3 py-2 text-xs"
            />
            <button type="button" onClick={addSection} className="inline-flex items-center gap-1 bg-slate-900 px-4 py-2 text-xs font-bold text-white">
              <Plus size={13} /> Add Section
            </button>
          </div>

          <div className="border border-slate-200 bg-white">
            {sections.map((sec, idx) => (
              <div key={sec.id} className="flex items-center justify-between gap-3 border-b border-slate-100 p-4">
                <div>
                  <div className="text-xs font-bold text-slate-900">{sec.props?.title || sec.type}</div>
                  <div className="text-[11px] text-slate-500">{sec.type} • Pos {idx + 1}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSections((prev) => prev.map((s, i) => (i === idx ? { ...s, visible: !s.visible } : s)))}
                    className={`px-2 py-1 text-[11px] font-bold ${sec.visible ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}
                  >
                    {sec.visible ? 'Visible' : 'Hidden'}
                  </button>
                  <button type="button" onClick={() => moveSection(idx, -1)} className="border border-slate-300 p-1 text-slate-600"><ArrowUp size={12} /></button>
                  <button type="button" onClick={() => moveSection(idx, 1)} className="border border-slate-300 p-1 text-slate-600"><ArrowDown size={12} /></button>
                  <button type="button" onClick={() => setSections((prev) => prev.filter((_, i) => i !== idx))} className="border border-rose-200 p-1 text-rose-600"><Trash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-4">
          <div className="mb-3 text-xs font-bold uppercase text-slate-700">Published Versions &amp; Rollback</div>
          <div className="flex flex-col gap-2">
            {layouts.map((l) => (
              <div key={l.id} className="flex items-center justify-between border border-slate-100 bg-slate-50 px-3 py-2 text-xs">
                <div>
                  <span className="font-bold text-slate-900">v{l.version}</span>
                  <span className="ml-2 text-[11px] uppercase text-slate-500">{l.status}</span>
                </div>
                {l.status !== 'published' && (
                  <button type="button" onClick={() => handleRollback(l.id, l.version)} className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700">
                    <RotateCcw size={11} /> Rollback
                  </button>
                )}
              </div>
            ))}
            {layouts.length === 0 && <div className="text-xs text-slate-400">No published versions yet.</div>}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
