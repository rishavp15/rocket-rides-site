'use client';

import React, { useEffect, useState } from 'react';
import { AlertTriangle, Wallet, ShieldAlert, Receipt, Check, X, Search } from 'lucide-react';
import AppShell from '@/components/AppShell';
import ReceiptModal from '@/components/ReceiptModal';
import { apiFetch } from '@/lib/api';
import type { ReceiptPayload } from '@/lib/invoices';
import type { RentalContract, WalletRequest, LedgerTransaction } from '@/types/fleet';

export default function FinancePage() {
  const [tab, setTab] = useState<'dues' | 'wallet' | 'deposits' | 'transactions'>('dues');
  const [rentals, setRentals] = useState<RentalContract[]>([]);
  const [walletReqs, setWalletReqs] = useState<WalletRequest[]>([]);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [search, setSearch] = useState('');
  const [receiptData, setReceiptData] = useState<ReceiptPayload | null>(null);

  const loadAll = () => {
    Promise.all([
      apiFetch<RentalContract[]>('/rentals/').catch(() => []),
      apiFetch<WalletRequest[]>('/wallet-requests/').catch(() => []),
      apiFetch<LedgerTransaction[]>('/transactions/').catch(() => []),
    ]).then(([r, w, t]) => {
      setRentals(r);
      setWalletReqs(w);
      setTransactions(t);
    });
  };

  useEffect(() => {
    loadAll();
  }, []);

  const decideWallet = async (id: number, status: 'approved' | 'rejected') => {
    await apiFetch(`/wallet-requests/${id}/decide/`, { method: 'POST', body: JSON.stringify({ status }) }).catch(() => null);
    loadAll();
  };

  const markRentalPaid = async (r: RentalContract) => {
    await apiFetch(`/rentals/${r.id}/mark_paid/`, {
      method: 'POST',
      body: JSON.stringify({ amount: Number(r.due_amount) || 0, payment_mode: 'cash' }),
    }).catch(() => null);
    loadAll();
  };

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch border-b border-slate-800 bg-slate-900">
        {[
          { id: 'dues', label: 'Dues & Rentals', icon: <AlertTriangle size={15} /> },
          { id: 'wallet', label: 'Wallet Approvals', icon: <Wallet size={15} /> },
          { id: 'deposits', label: 'Security Deposits', icon: <ShieldAlert size={15} /> },
          { id: 'transactions', label: 'Transactions', icon: <Receipt size={15} /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id as typeof tab)}
            className={`flex h-full items-center gap-2 px-5 text-[13px] ${
              tab === t.id ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      <div className="p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="relative w-72">
            <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search rider, vehicle, reference..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
            />
          </div>
        </div>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Total Collected (Visible)</div>
            <div className="mt-0.5 text-lg font-extrabold text-emerald-600">
              ₹{rentals.reduce((sum, r) => sum + Number(r.total_paid || 0), 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Pending Dues</div>
            <div className="mt-0.5 text-lg font-extrabold text-rose-600">
              ₹{rentals.reduce((sum, r) => sum + Number(r.due_amount || 0), 0).toLocaleString('en-IN')}
            </div>
          </div>
          <div className="border border-slate-200 bg-white p-3">
            <div className="text-[11px] font-semibold text-slate-500">Ledger Transactions</div>
            <div className="mt-0.5 text-lg font-extrabold text-slate-900">{transactions.length}</div>
          </div>
        </div>
        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                {tab === 'dues' && (
                  <>
                    <th className="px-4 py-3 font-bold">Rider</th>
                    <th className="px-4 py-3 font-bold">Vehicle</th>
                    <th className="px-4 py-3 font-bold">Total Paid</th>
                    <th className="px-4 py-3 font-bold">Due Amount</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 text-right font-bold">Action</th>
                  </>
                )}
                {tab === 'wallet' && (
                  <>
                    <th className="px-4 py-3 font-bold">Rider</th>
                    <th className="px-4 py-3 font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">UTR Ref</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </>
                )}
                {tab === 'deposits' && (
                  <>
                    <th className="px-4 py-3 font-bold">Rider</th>
                    <th className="px-4 py-3 font-bold">Category</th>
                    <th className="px-4 py-3 font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">Reference</th>
                  </>
                )}
                {tab === 'transactions' && (
                  <>
                    <th className="px-4 py-3 font-bold">Rider</th>
                    <th className="px-4 py-3 font-bold">Category</th>
                    <th className="px-4 py-3 font-bold">Direction</th>
                    <th className="px-4 py-3 font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">Mode</th>
                    <th className="px-4 py-3 text-right font-bold">Receipt</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {tab === 'dues' && rentals
                .filter((r) => !search.trim() || (r.rider_name || '').toLowerCase().includes(search.toLowerCase()) || (r.vehicle_code || '').toLowerCase().includes(search.toLowerCase()))
                .map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-bold text-slate-900">{r.rider_name}</td>
                  <td className="px-4 py-3">{r.vehicle_code || '—'}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(r.total_paid).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 font-bold text-red-600">₹{Number(r.due_amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 uppercase">{r.payment_status}</td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setReceiptData({
                            receiptNumber: `INV-${r.id}`,
                            date: r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—',
                            riderName: r.rider_name || 'Rider',
                            riderPhone: '',
                            vehicleCode: r.vehicle_code || 'Unassigned',
                            planName: r.plan_name || 'Standard Plan',
                            amountPaid: Number(r.total_paid),
                            paymentMode: r.payment_status,
                            remarks: `Due: ₹${Number(r.due_amount).toLocaleString('en-IN')}`,
                          })
                        }
                        className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Receipt size={12} /> Receipt
                      </button>
                      {r.payment_status !== 'paid' && (
                        <button type="button" onClick={() => markRentalPaid(r)} className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white">
                          <Check size={12} /> Mark Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {tab === 'wallet' && walletReqs
                .filter((w) => !search.trim() || (w.rider_name || '').toLowerCase().includes(search.toLowerCase()) || (w.utr_reference || '').toLowerCase().includes(search.toLowerCase()))
                .map((w) => (
                <tr key={w.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-bold text-slate-900">{w.rider_name}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(w.amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">{w.utr_reference || '—'}</td>
                  <td className="px-4 py-3 uppercase">{w.status}</td>
                  <td className="px-4 py-3 text-right">
                    {w.status === 'pending' && (
                      <div className="inline-flex gap-1.5">
                        <button type="button" onClick={() => decideWallet(w.id, 'approved')} className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white">
                          <Check size={12} /> Approve
                        </button>
                        <button type="button" onClick={() => decideWallet(w.id, 'rejected')} className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-600">
                          <X size={12} /> Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {tab === 'deposits' && transactions
                .filter((t) => t.category === 'deposit' && (!search.trim() || (t.rider_name || '').toLowerCase().includes(search.toLowerCase()) || (t.reference || '').toLowerCase().includes(search.toLowerCase())))
                .map((t) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-bold text-slate-900">{t.rider_name || '—'}</td>
                  <td className="px-4 py-3 uppercase">{t.category}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">{t.reference || '—'}</td>
                </tr>
              ))}
              {tab === 'transactions' && transactions
                .filter((t) => !search.trim() || (t.rider_name || '').toLowerCase().includes(search.toLowerCase()) || (t.reference || '').toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
                .map((t) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 font-bold text-slate-900">{t.rider_name || '—'}</td>
                  <td className="px-4 py-3 uppercase">{t.category}</td>
                  <td className="px-4 py-3 uppercase">{t.direction}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 uppercase">{t.payment_mode}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        setReceiptData({
                          receiptNumber: t.reference || `TXN-${t.id}`,
                          date: new Date(t.created_at).toLocaleDateString('en-IN'),
                          riderName: t.rider_name || 'Rider',
                          riderPhone: '',
                          vehicleCode: 'Fleet Ledger',
                          planName: `${t.category.toUpperCase()} (${t.direction.toUpperCase()})`,
                          amountPaid: Number(t.amount),
                          paymentMode: t.payment_mode,
                          remarks: t.notes || t.reference || '',
                        })
                      }
                      className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                    >
                      <Receipt size={12} /> Receipt
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ReceiptModal
        open={Boolean(receiptData)}
        onClose={() => setReceiptData(null)}
        data={receiptData}
      />
    </AppShell>
  );
}
