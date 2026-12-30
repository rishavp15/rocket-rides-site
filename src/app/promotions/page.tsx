'use client';

import React, { useEffect, useState } from 'react';
import { Tag, Users, Percent, Plus, Trash2, CheckCircle, Save } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';

interface Coupon {
  id: number;
  code: string;
  title: string;
  discount_type: 'flat' | 'percent';
  discount_value: string | number;
  max_discount: string | number | null;
  min_order_amount: string | number;
  usage_limit: number;
  used_count: number;
  valid_until: string | null;
  is_active: boolean;
}

interface PromoConfig {
  referral_enabled: boolean;
  referral_bonus_referrer: string | number;
  referral_bonus_referee: string | number;
  cashback_enabled: boolean;
  cashback_percent: string | number;
  cashback_max_cap: string | number;
  cashback_min_recharge: string | number;
}

export default function PromotionsPage() {
  const [tab, setTab] = useState<'coupons' | 'referral' | 'cashback'>('coupons');
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  const [couponForm, setCouponForm] = useState({
    code: '',
    title: '',
    discount_type: 'flat' as 'flat' | 'percent',
    discount_value: '50',
    max_discount: '',
    min_order_amount: '0',
    usage_limit: '0',
    valid_until: '',
    is_active: true,
  });

  const [config, setConfig] = useState<PromoConfig>({
    referral_enabled: true,
    referral_bonus_referrer: 100,
    referral_bonus_referee: 50,
    cashback_enabled: true,
    cashback_percent: 5,
    cashback_max_cap: 200,
    cashback_min_recharge: 500,
  });

  const loadAll = async () => {
    const [c, cfg] = await Promise.all([
      apiFetch<Coupon[]>('/coupons/').catch(() => []),
      apiFetch<PromoConfig>('/promotions/config/').catch(() => null),
    ]);
    setCoupons(c);
    if (cfg) setConfig(cfg);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...couponForm,
      code: couponForm.code.trim().toUpperCase(),
      discount_value: Number(couponForm.discount_value || 0),
      max_discount: couponForm.max_discount ? Number(couponForm.max_discount) : null,
      min_order_amount: Number(couponForm.min_order_amount || 0),
      usage_limit: Number(couponForm.usage_limit || 0),
      valid_until: couponForm.valid_until || null,
    };
    if (editingId) {
      await apiFetch(`/coupons/${editingId}/`, { method: 'PATCH', body: JSON.stringify(payload) });
      setEditingId(null);
    } else {
      await apiFetch('/coupons/', { method: 'POST', body: JSON.stringify(payload) });
    }
    setCouponForm({
      code: '',
      title: '',
      discount_type: 'flat',
      discount_value: '50',
      max_discount: '',
      min_order_amount: '0',
      usage_limit: '0',
      valid_until: '',
      is_active: true,
    });
    setShowAdd(false);
    loadAll();
  };

  const handleToggleCoupon = async (c: Coupon) => {
    await apiFetch(`/coupons/${c.id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: !c.is_active }),
    });
    loadAll();
  };

  const handleDeleteCoupon = async (id: number) => {
    if (!window.confirm('Delete this coupon?')) return;
    await apiFetch(`/coupons/${id}/`, { method: 'DELETE' });
    setEditingId(null);
    setShowAdd(false);
    loadAll();
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/promotions/config/', {
      method: 'PATCH',
      body: JSON.stringify(config),
    });
    setSavedMsg('Settings saved');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900 pr-6">
        <div className="flex h-full items-stretch overflow-x-auto">
          {[
            { id: 'coupons', label: `Coupons (${coupons.length})`, icon: <Tag size={15} /> },
            { id: 'referral', label: 'Refer & Earn', icon: <Users size={15} /> },
            { id: 'cashback', label: 'Cashback Rules', icon: <Percent size={15} /> },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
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

        {tab === 'coupons' && (
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setCouponForm({
                  code: '',
                  title: '',
                  discount_type: 'flat',
                  discount_value: '50',
                  max_discount: '',
                  min_order_amount: '0',
                  usage_limit: '0',
                  valid_until: '',
                  is_active: true,
                });
                setShowAdd((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
            >
              <Plus size={14} /> Add Coupon
            </button>
          </div>
        )}
      </div>

      <div className="p-6">
        {savedMsg && (
          <div className="mb-4 flex items-center gap-2 border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
            <CheckCircle size={14} /> {savedMsg}
          </div>
        )}

        {tab === 'coupons' && (
          <>
            {showAdd && (
              <form onSubmit={handleSaveCoupon} className="mb-5 border border-slate-200 bg-white p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                  <input required placeholder="Code (e.g. ROCKET50)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="border border-slate-300 px-3 py-2 text-xs font-bold uppercase" />
                  <input placeholder="Title / Description" value={couponForm.title} onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                  <select value={couponForm.discount_type} onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value as 'flat' | 'percent' })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                    <option value="flat">Flat Discount (₹)</option>
                    <option value="percent">Percentage (%)</option>
                  </select>
                  <input required type="number" min={1} placeholder="Discount Value" value={couponForm.discount_value} onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                  <input type="number" min={0} placeholder="Max Discount (₹, optional)" value={couponForm.max_discount} onChange={(e) => setCouponForm({ ...couponForm, max_discount: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                  <input type="number" min={0} placeholder="Min Order Amount (₹)" value={couponForm.min_order_amount} onChange={(e) => setCouponForm({ ...couponForm, min_order_amount: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                  <input type="number" min={0} placeholder="Usage Limit (0 = unlimited)" value={couponForm.usage_limit} onChange={(e) => setCouponForm({ ...couponForm, usage_limit: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                  <input type="date" value={couponForm.valid_until} onChange={(e) => setCouponForm({ ...couponForm, valid_until: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button type="submit" className="bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">
                    {editingId ? 'Update Coupon' : 'Save Coupon'}
                  </button>
                  {editingId && (
                    <button type="button" onClick={() => handleDeleteCoupon(editingId)} className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100">
                      <Trash2 size={12} /> Delete
                    </button>
                  )}
                </div>
              </form>
            )}

            <div className="overflow-x-auto border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-3 font-bold">Code</th>
                    <th className="px-4 py-3 font-bold">Title</th>
                    <th className="px-4 py-3 font-bold">Discount</th>
                    <th className="px-4 py-3 font-bold">Min Order</th>
                    <th className="px-4 py-3 font-bold">Usage</th>
                    <th className="px-4 py-3 font-bold">Valid Until</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-slate-900">{c.code}</td>
                      <td className="px-4 py-3 text-slate-600">{c.title || '—'}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">
                        {c.discount_type === 'flat' ? `₹${c.discount_value}` : `${c.discount_value}%`}
                        {c.max_discount ? ` (max ₹${c.max_discount})` : ''}
                      </td>
                      <td className="px-4 py-3 text-slate-600">₹{c.min_order_amount}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {c.used_count} / {c.usage_limit || '∞'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.valid_until || 'No expiry'}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(c)}
                          className={`px-2 py-0.5 text-[11px] font-bold ${
                            c.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {c.is_active ? 'Active' : 'Paused'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(c.id);
                            setCouponForm({
                              code: c.code,
                              title: c.title || '',
                              discount_type: c.discount_type,
                              discount_value: String(c.discount_value),
                              max_discount: c.max_discount ? String(c.max_discount) : '',
                              min_order_amount: String(c.min_order_amount),
                              usage_limit: String(c.usage_limit),
                              valid_until: c.valid_until || '',
                              is_active: c.is_active,
                            });
                            setShowAdd(true);
                          }}
                          className="border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                  {coupons.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                        No coupons created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {tab === 'referral' && (
          <form onSubmit={handleSaveConfig} className="max-w-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-slate-900">Refer &amp; Earn Program</h2>
            <label className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={config.referral_enabled} onChange={(e) => setConfig({ ...config, referral_enabled: e.target.checked })} />
              Enable Refer &amp; Earn for Riders
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Referrer Bonus (₹)</label>
                <input type="number" min={0} value={config.referral_bonus_referrer} onChange={(e) => setConfig({ ...config, referral_bonus_referrer: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">New Rider (Referee) Bonus (₹)</label>
                <input type="number" min={0} value={config.referral_bonus_referee} onChange={(e) => setConfig({ ...config, referral_bonus_referee: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
              </div>
            </div>
            <button type="submit" className="mt-5 inline-flex items-center gap-1.5 bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">
              <Save size={13} /> Save Referral Settings
            </button>
          </form>
        )}

        {tab === 'cashback' && (
          <form onSubmit={handleSaveConfig} className="max-w-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 text-sm font-bold text-slate-900">Wallet &amp; Booking Cashback Rules</h2>
            <label className="mb-4 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input type="checkbox" checked={config.cashback_enabled} onChange={(e) => setConfig({ ...config, cashback_enabled: e.target.checked })} />
              Enable Automatic Cashback
            </label>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Cashback (%)</label>
                <input type="number" min={0} step="0.5" value={config.cashback_percent} onChange={(e) => setConfig({ ...config, cashback_percent: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Max Cashback Cap (₹)</label>
                <input type="number" min={0} value={config.cashback_max_cap} onChange={(e) => setConfig({ ...config, cashback_max_cap: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-600">Min Recharge / Order (₹)</label>
                <input type="number" min={0} value={config.cashback_min_recharge} onChange={(e) => setConfig({ ...config, cashback_min_recharge: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
              </div>
            </div>
            <button type="submit" className="mt-5 inline-flex items-center gap-1.5 bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">
              <Save size={13} /> Save Cashback Rules
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}
