'use client';

import React, { useEffect, useState } from 'react';
import { Send } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { BroadcastMessage } from '@/types/fleet';

export default function BroadcastPage() {
  const [messages, setMessages] = useState<BroadcastMessage[]>([]);
  const [form, setForm] = useState({ title: '', message: '', audience: 'all', channel: 'both' });

  const load = () => {
    apiFetch<BroadcastMessage[]>('/broadcasts/').then(setMessages).catch(() => setMessages([]));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/broadcasts/', { method: 'POST', body: JSON.stringify(form) });
    setForm({ title: '', message: '', audience: 'all', channel: 'both' });
    load();
  };

  return (
    <AppShell>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form onSubmit={handleSend} className="flex flex-col gap-3.5 border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-bold text-slate-900">Send Rider Broadcast</h2>
          <input required placeholder="Broadcast Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
          <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
            <option value="all">All Riders</option>
            <option value="active_riders">Active Riders</option>
            <option value="overdue_riders">Overdue Riders</option>
          </select>
          <select value={form.channel} onChange={(e) => setForm({ ...form, channel: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs font-semibold">
            <option value="both">Both (WhatsApp + FCM Push)</option>
            <option value="whatsapp">WhatsApp Only (Meta Cloud API)</option>
            <option value="app">App Push Only (FCM)</option>
          </select>
          <textarea required rows={4} placeholder="Message content..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="border border-slate-300 p-3 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600">
            <Send size={14} /> Send Broadcast
          </button>
        </form>

        <div className="border border-slate-200 bg-white p-5">
          <h2 className="mb-3 text-sm font-bold text-slate-900">Recent Broadcasts</h2>
          <div className="flex flex-col gap-2.5">
            {messages.map((m) => (
              <div key={m.id} className="border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{m.title}</span>
                  <span className="bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700">{m.audience}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{m.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
