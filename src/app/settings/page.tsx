'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, BatteryCharging, QrCode, Tag, LogOut, Save, Plus, Wrench, Trash2 } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { PlatformSettings, RentalPlan, Stand, Vehicle } from '@/types/fleet';

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export default function SettingsPage() {
  const { logout } = useAuth();
  const [tab, setTab] = useState<'billing' | 'swap' | 'service' | 'payment' | 'plans' | 'account'>('billing');
  const [settings, setSettings] = useState<PlatformSettings>({
    id: 1,
    weekly_collection_day: 'tuesday',
    weekly_cycle_mode: 'prepaid',
    weekly_schedule_rule: 'fixed_day',
    upi_id: '',
    upi_merchant_name: 'Rocket Rides',
    monthly_free_swaps: 30,
    extra_swap_fee: '50',
    auto_assign_service_technician: false,
    refund_unused_rent_on_early_return: false,
    gst_mode: 'exclude',
    online_only_payments: true,
    vehicle_allotment_mode: 'direct',
    auto_approve_kyc: false,
  });
  const [initialSettings, setInitialSettings] = useState<PlatformSettings | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [onlineConfirmText, setOnlineConfirmText] = useState('');
  const [plans, setPlans] = useState<RentalPlan[]>([]);
  const [stands, setStands] = useState<Stand[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [newPlan, setNewPlan] = useState({
    name: '',
    billing_cycle: 'weekly',
    price: '',
    security_deposit: '',
    stand: '',
    vehicle: '',
    vehicle_model: '',
  });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    Promise.all([
      apiFetch<PlatformSettings>('/settings/').catch(() => null),
      apiFetch<RentalPlan[]>('/plans/').catch(() => []),
      apiFetch<Stand[]>('/stands/').catch(() => []),
      apiFetch<Vehicle[]>('/vehicles/').catch(() => []),
    ]).then(([s, p, std, v]) => {
      if (s) setSettings(s);
      setPlans(p);
      setStands(std);
      setVehicles(v);
    });
  }, []);

  const getChangedFields = () => {
    if (!initialSettings) return [];
    const labels: Record<string, string> = {
      weekly_cycle_mode: 'Advance Payment',
      weekly_schedule_rule: 'Payment Schedule',
      refund_unused_rent_on_early_return: 'Return Unused Balance',
      auto_approve_kyc: 'Auto Approve User after KYC',
      auto_assign_service_technician: 'Auto-Assign Service to Technician',
      gst_mode: 'Default Spare Parts GST Mode',
      vehicle_allotment_mode: 'Vehicle Allotment Mode',
      online_only_payments: 'Online Only Payments',
    };
    return Object.entries(labels)
      .filter(([key]) => String((settings as unknown as Record<string, unknown>)[key] ?? '') !== String((initialSettings as unknown as Record<string, unknown>)[key] ?? ''))
      .map(([key, label]) => ({
        label,
        from: String((initialSettings as unknown as Record<string, unknown>)[key] ?? '—'),
        to: String((settings as unknown as Record<string, unknown>)[key] ?? '—'),
      }));
  };

  const commitSaveSettings = async () => {
    setConfirmOpen(false);
    setSavedMsg('');
    const updated = await apiFetch<PlatformSettings>('/settings/', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
    setSettings(updated);
    setInitialSettings(updated);
    setSavedMsg('Settings saved.');
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (initialSettings && getChangedFields().length > 0) {
      setConfirmOpen(true);
      return;
    }
    await commitSaveSettings();
  };

  const addPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/plans/', {
      method: 'POST',
      body: JSON.stringify({
        name: newPlan.name,
        billing_cycle: newPlan.billing_cycle,
        price: Number(newPlan.price),
        security_deposit: Number(newPlan.security_deposit || 0),
        stand: newPlan.stand ? Number(newPlan.stand) : null,
        vehicle: newPlan.vehicle ? Number(newPlan.vehicle) : null,
        vehicle_model: newPlan.vehicle_model,
      }),
    });
    setNewPlan({ name: '', billing_cycle: 'weekly', price: '', security_deposit: '', stand: '', vehicle: '', vehicle_model: '' });
    setPlans(await apiFetch<RentalPlan[]>('/plans/'));
  };

  const deletePlan = async (id: number) => {
    await apiFetch(`/plans/${id}/`, { method: 'DELETE' }).catch(() => null);
    setPlans(await apiFetch<RentalPlan[]>('/plans/').catch(() => []));
  };

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch overflow-x-auto border-b border-slate-800 bg-slate-900">
        {[
          { id: 'billing', label: 'Weekly Billing', icon: <Calendar size={15} /> },
          { id: 'swap', label: 'Battery Swaps', icon: <BatteryCharging size={15} /> },
          { id: 'service', label: 'Service & Workshop', icon: <Wrench size={15} /> },
          { id: 'payment', label: 'Payment & UPI', icon: <QrCode size={15} /> },
          { id: 'plans', label: 'Subscription Plans', icon: <Tag size={15} /> },
          { id: 'account', label: 'Account & App', icon: <LogOut size={15} /> },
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

      <div className="p-6">
        {savedMsg && (
          <div className="mb-4 border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
            {savedMsg}
          </div>
        )}

        {tab === 'billing' && (
          <form onSubmit={saveSettings} className="flex flex-col gap-5 border border-slate-200 bg-white p-6">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-700">Billing Cycle Mode *</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { id: 'prepaid', title: 'Prepaid (Advance payment)', desc: 'Rider pays before the weekly cycle begins' },
                  { id: 'postpaid', title: 'Postpaid (Paid after Cycle)', desc: 'Rider pays after completing the weekly cycle' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, weekly_cycle_mode: m.id as 'prepaid' | 'postpaid' })}
                    className={`border p-3 text-left ${settings.weekly_cycle_mode === m.id ? 'border-2 border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}
                  >
                    <div className="text-xs font-bold text-slate-900">{m.title}</div>
                    <div className="text-[11px] text-slate-500">{m.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-700">Payment Schedule Rule *</label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { id: 'fixed_day', title: 'Keep Payment on Fixed Weekday', desc: 'Collect on Monday / Tuesday / Wednesday etc.' },
                  { id: 'cycle_boundary', title: 'Just on Cycle End / Start', desc: 'Collect at the exact start or end of each 7-day cycle' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, weekly_schedule_rule: r.id as 'fixed_day' | 'cycle_boundary' })}
                    className={`border p-3 text-left ${settings.weekly_schedule_rule === r.id ? 'border-2 border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50'}`}
                  >
                    <div className="text-xs font-bold text-slate-900">{r.title}</div>
                    <div className="text-[11px] text-slate-500">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {settings.weekly_schedule_rule === 'fixed_day' && (
              <div>
                <label className="mb-2 block text-xs font-bold uppercase text-slate-700">Select Weekly Payment Day *</label>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setSettings({ ...settings, weekly_collection_day: day })}
                      className={`border px-3.5 py-2 text-xs font-bold capitalize ${
                        settings.weekly_collection_day === day ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-700">
                Early Vehicle Return Balance Policy *
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, refund_unused_rent_on_early_return: true })}
                  className={`border p-3 text-left ${
                    settings.refund_unused_rent_on_early_return
                      ? 'border-2 border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">Return Unused Balance (Refund)</div>
                  <div className="text-[11px] text-slate-500">
                    If rider returns the vehicle before the rent payment date, credit unused days&apos; rent back to rider wallet.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, refund_unused_rent_on_early_return: false })}
                  className={`border p-3 text-left ${
                    !settings.refund_unused_rent_on_early_return
                      ? 'border-2 border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900">Do Not Return Unused Balance</div>
                  <div className="text-[11px] text-slate-500">
                    No rent refund is issued if the vehicle is returned before the next rent payment date.
                  </div>
                </button>
              </div>
            </div>

            <button type="submit" className="inline-flex w-fit items-center gap-2 bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-600">
              <Save size={14} /> Save Weekly Billing Settings
            </button>
          </form>
        )}

        {tab === 'swap' && (
          <form onSubmit={saveSettings} className="grid max-w-xl grid-cols-1 gap-4 border border-slate-200 bg-white p-6">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">Monthly Free Swaps</label>
              <input type="number" value={settings.monthly_free_swaps} onChange={(e) => setSettings({ ...settings, monthly_free_swaps: Number(e.target.value) })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">Extra Swap Fee (₹)</label>
              <input type="number" value={settings.extra_swap_fee} onChange={(e) => setSettings({ ...settings, extra_swap_fee: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <button type="submit" className="inline-flex w-fit items-center gap-2 bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white">
              <Save size={14} /> Save Swap Rules
            </button>
          </form>
        )}

        {tab === 'service' && (
          <form onSubmit={saveSettings} className="flex max-w-2xl flex-col gap-5 border border-slate-200 bg-white p-6">
            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-700">
                Auto-Assign Service to Technician
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, auto_assign_service_technician: true })}
                  className={`border p-3.5 text-left ${
                    settings.auto_assign_service_technician
                      ? 'border-2 border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">ON — Auto-Assign Nearest Free Tech</div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    New service tickets automatically route to an active technician at the same hub with the fewest open jobs.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, auto_assign_service_technician: false })}
                  className={`border p-3.5 text-left ${
                    !settings.auto_assign_service_technician
                      ? 'border-2 border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">OFF — Manual Assignment</div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Admin or Hub Manager manually selects and assigns a technician for each service ticket.
                  </div>
                </button>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-bold uppercase text-slate-700">
                Default Spare Parts GST Mode
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, gst_mode: 'include' })}
                  className={`border p-3.5 text-left ${
                    settings.gst_mode === 'include'
                      ? 'border-2 border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">GST Included (Inclusive)</div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Spare part prices already include GST; no extra tax is added on top of unit price.
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, gst_mode: 'exclude' })}
                  className={`border p-3.5 text-left ${
                    (settings.gst_mode || 'exclude') === 'exclude'
                      ? 'border-2 border-emerald-500 bg-emerald-50'
                      : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  <div className="text-xs font-extrabold text-slate-900">GST Excluded (Added on Top)</div>
                  <div className="mt-1 text-[11px] text-slate-500">
                    Each part&apos;s GST % is calculated and added on top of the unit price in service &amp; parts bills.
                  </div>
                </button>
              </div>
            </div>

            <button type="submit" className="inline-flex w-fit items-center gap-2 bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-600">
              <Save size={14} /> Save Service Settings
            </button>
          </form>
        )}

        {tab === 'payment' && (
          <form onSubmit={saveSettings} className="grid max-w-xl grid-cols-1 gap-4 border border-slate-200 bg-white p-6">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">UPI ID</label>
              <input value={settings.upi_id} onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })} placeholder="merchant@upi" className="w-full border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase text-slate-700">Merchant Name</label>
              <input value={settings.upi_merchant_name} onChange={(e) => setSettings({ ...settings, upi_merchant_name: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="border border-slate-200 bg-slate-50 p-3">
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-bold text-slate-900">Auto Approve User Account after KYC</div>
                  <div className="text-[11px] text-slate-600">
                    When ON, rider accounts are automatically approved once KYC is submitted.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(settings.auto_approve_kyc)}
                  onClick={() => setSettings({ ...settings, auto_approve_kyc: !settings.auto_approve_kyc })}
                  className={`relative inline-flex h-8 w-[70px] shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
                    settings.auto_approve_kyc ? 'bg-[#65a30d]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`w-full text-[11px] font-extrabold tracking-wide text-white ${
                      settings.auto_approve_kyc ? 'pl-2 text-left' : 'pr-2 text-right'
                    }`}
                  >
                    {settings.auto_approve_kyc ? 'ON' : 'OFF'}
                  </span>
                  <span
                    className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                      settings.auto_approve_kyc ? 'translate-x-[38px]' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="text-xs font-bold text-slate-900">Vehicle Allotment Mode</div>
                  <div className="text-[11px] text-slate-600">
                    Choose whether bookings assign an available EV directly or require Hub Manager approval first.
                  </div>
                </div>
                <select
                  value={settings.vehicle_allotment_mode || 'direct'}
                  onChange={(e) => setSettings({ ...settings, vehicle_allotment_mode: e.target.value })}
                  className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900"
                >
                  <option value="direct">Direct Allotment</option>
                  <option value="hub_approval">Hub Approval Required</option>
                </select>
              </div>

              <div className="mb-4 border-b border-slate-200 pb-4">
                <div className="mb-3 text-xs font-extrabold uppercase tracking-wide text-slate-800">
                  WhatsApp &amp; FCM Auto-Broadcast
                </div>
                <div className="space-y-3">
                  {[
                    { key: 'whatsapp_broadcast_enabled', label: 'WhatsApp Broadcast (Meta Cloud API)', desc: 'Send broadcasts and alerts via WhatsApp.' },
                    { key: 'fcm_broadcast_enabled', label: 'FCM Push Notifications', desc: 'Send mobile push notifications via Firebase.' },
                    { key: 'auto_broadcast_enabled', label: 'Master Auto-Broadcast', desc: 'Enable automated event-based notifications.' },
                    { key: 'auto_broadcast_rent_due', label: 'Auto-Broadcast: Rent Due Reminders', desc: 'Notify riders automatically before/on rent due date.' },
                    { key: 'auto_broadcast_kyc_approved', label: 'Auto-Broadcast: KYC Approved', desc: 'Notify rider when their KYC is verified.' },
                    { key: 'auto_broadcast_vehicle_assigned', label: 'Auto-Broadcast: Vehicle Assigned', desc: 'Send pickup details when an EV is allotted.' },
                    { key: 'auto_broadcast_service_updates', label: 'Auto-Broadcast: Service Updates', desc: 'Notify rider on service ticket status changes.' },
                  ].map((item) => {
                    const checked = Boolean((settings as unknown as Record<string, unknown>)[item.key]);
                    return (
                      <div key={item.key} className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs font-bold text-slate-900">{item.label}</div>
                          <div className="text-[11px] text-slate-600">{item.desc}</div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={checked}
                          onClick={() => setSettings({ ...settings, [item.key]: !checked })}
                          className={`relative inline-flex h-8 w-[70px] shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors ${
                            checked ? 'bg-[#65a30d]' : 'bg-slate-300'
                          }`}
                        >
                          <span
                            className={`w-full text-[11px] font-extrabold tracking-wide text-white ${
                              checked ? 'pl-2 text-left' : 'pr-2 text-right'
                            }`}
                          >
                            {checked ? 'ON' : 'OFF'}
                          </span>
                          <span
                            className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                              checked ? 'translate-x-[38px]' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input
                    placeholder="WhatsApp Phone Number ID"
                    value={settings.whatsapp_phone_number_id || ''}
                    onChange={(e) => setSettings({ ...settings, whatsapp_phone_number_id: e.target.value })}
                    className="border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    placeholder="WhatsApp Access Token"
                    value={settings.whatsapp_access_token || ''}
                    onChange={(e) => setSettings({ ...settings, whatsapp_access_token: e.target.value })}
                    className="border border-slate-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="password"
                    placeholder="FCM Server Key"
                    value={settings.fcm_server_key || ''}
                    onChange={(e) => setSettings({ ...settings, fcm_server_key: e.target.value })}
                    className="border border-slate-300 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-slate-900">Complete Online Payment Infrastructure</div>
                  <div className="text-[11px] text-slate-600">
                    When ON, the entire system works only on online transactions (UPI / Payment Gateway / Wallet) with no cash involvement.
                  </div>
                </div>
                <span className={`px-2 py-0.5 text-[11px] font-bold ${settings.online_only_payments ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                  {settings.online_only_payments ? 'ONLINE ONLY' : 'ONLINE AND CASH'}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder={settings.online_only_payments ? 'Type ONLINE AND CASH to switch' : 'Type ONLINE ONLY to switch'}
                  value={onlineConfirmText}
                  onChange={(e) => setOnlineConfirmText(e.target.value)}
                  className="w-60 border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={
                    onlineConfirmText.trim().toUpperCase() !==
                    (settings.online_only_payments ? 'ONLINE AND CASH' : 'ONLINE ONLY')
                  }
                  onClick={() => {
                    setSettings({ ...settings, online_only_payments: !settings.online_only_payments });
                    setOnlineConfirmText('');
                  }}
                  className="bg-slate-900 px-3 py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {settings.online_only_payments ? 'Switch to ONLINE AND CASH' : 'Switch to ONLINE ONLY'}
                </button>
              </div>
            </div>
            <button type="submit" className="inline-flex w-fit items-center gap-2 bg-emerald-500 px-5 py-2.5 text-xs font-bold text-white">
              <Save size={14} /> Save Payment Settings
            </button>
          </form>
        )}

        {tab === 'plans' && (
          <div className="flex flex-col gap-5">
            <form onSubmit={addPlan} className="grid grid-cols-1 gap-3 border border-slate-200 bg-white p-4 sm:grid-cols-4">
              <input required placeholder="Plan Name" value={newPlan.name} onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <select value={newPlan.billing_cycle} onChange={(e) => setNewPlan({ ...newPlan, billing_cycle: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <input required type="number" placeholder="Price (₹)" value={newPlan.price} onChange={(e) => setNewPlan({ ...newPlan, price: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <input type="number" placeholder="Security Deposit (₹)" value={newPlan.security_deposit} onChange={(e) => setNewPlan({ ...newPlan, security_deposit: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <select value={newPlan.stand} onChange={(e) => setNewPlan({ ...newPlan, stand: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                <option value="">All Stands / Hubs</option>
                {stands.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select value={newPlan.vehicle} onChange={(e) => setNewPlan({ ...newPlan, vehicle: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                <option value="">All Vehicles</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_code} ({v.model_name})</option>)}
              </select>
              <input placeholder="Or Vehicle Model (optional)" value={newPlan.vehicle_model} onChange={(e) => setNewPlan({ ...newPlan, vehicle_model: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <button type="submit" className="inline-flex items-center justify-center gap-1.5 bg-emerald-500 px-4 py-2 text-xs font-bold text-white">
                <Plus size={14} /> Add Plan
              </button>
            </form>

            <div className="border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-3 font-bold">Plan</th>
                    <th className="px-4 py-3 font-bold">Stand / Hub</th>
                    <th className="px-4 py-3 font-bold">Vehicle / Model</th>
                    <th className="px-4 py-3 font-bold">Cycle</th>
                    <th className="px-4 py-3 font-bold">Price</th>
                    <th className="px-4 py-3 font-bold">Security Deposit</th>
                    <th className="px-4 py-3 text-right font-bold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-bold text-slate-900">{p.name}</td>
                      <td className="px-4 py-3">{p.stand_name || 'All Stands'}</td>
                      <td className="px-4 py-3">{p.vehicle_code || p.vehicle_model || 'All Vehicles'}</td>
                      <td className="px-4 py-3 uppercase">{p.billing_cycle}</td>
                      <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(p.price).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 font-bold">₹{Number(p.security_deposit).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => deletePlan(p.id)}
                          className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600"
                        >
                          <Trash2 size={11} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'account' && (
          <div className="flex items-center justify-between border border-slate-200 bg-white p-6">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Session & Account</h3>
              <p className="text-xs text-slate-500">Sign out of your current Rocket Rides Admin session.</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600"
            >
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        )}
      </div>
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl">
            <h3 className="text-sm font-extrabold text-slate-900">Confirm Settings Changes</h3>
            <p className="mt-1 text-xs text-slate-600">The following settings will be updated:</p>
            <div className="mt-3 space-y-2 border-y border-slate-100 py-3">
              {getChangedFields().map((c) => (
                <div key={c.label} className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700">{c.label}</span>
                  <span className="font-mono text-[11px] text-slate-900">
                    {c.from} → <strong className="text-emerald-700">{c.to}</strong>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={commitSaveSettings}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Confirm &amp; Save
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
