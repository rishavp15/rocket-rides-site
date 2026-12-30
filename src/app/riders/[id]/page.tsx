'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileCheck,
  Printer,
  Bike,
  Wrench,
  Receipt,
  ShieldBan,
  ShieldCheck,
  Pencil,
  Upload,
  Wallet,
  X,
  Check,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import {
  openNocCertificateWindow,
  openRentInvoiceWindow,
  openServiceInvoiceWindow,
  openTransactionReceiptWindow,
} from '@/lib/invoices';
import type { Rider, RentalContract, ServiceTicket, LedgerTransaction } from '@/types/fleet';

interface RiderProfileResponse {
  rider: Rider;
  rentals: RentalContract[];
  services: ServiceTicket[];
  transactions: LedgerTransaction[];
  summary?: {
    total_rent_paid: number;
    rental_dues: number;
    service_dues: number;
    total_dues: number;
    total_service_cost: number;
    active_vehicle_id: number | null;
    active_vehicle_code: string | null;
  };
}

function RiderDetailInner() {
  const params = useParams();
  const router = useRouter();
  const id = String(params.id);
  const [profile, setProfile] = useState<RiderProfileResponse | null>(null);
  const [tab, setTab] = useState<'overview' | 'contacts' | 'timeline' | 'rentals' | 'services' | 'transactions'>('overview');
  const [errorMsg, setErrorMsg] = useState('');
  const [nocNotes, setNocNotes] = useState('All dues cleared and vehicle returned in good condition.');
  const [issuing, setIssuing] = useState(false);

  // Edit Rider Modal
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ full_name: '', phone: '', email: '', kyc_status: 'pending' });
  const [savingEdit, setSavingEdit] = useState(false);

  // Wallet / Deposit Adjustment Modal
  const [adjustTarget, setAdjustTarget] = useState<'wallet' | 'deposit' | null>(null);
  const [adjustForm, setAdjustForm] = useState({ direction: 'credit' as 'credit' | 'debit', amount: '', notes: '' });
  const [savingAdjust, setSavingAdjust] = useState(false);

  // KYC Upload & Decisions
  const [uploadingKyc, setUploadingKyc] = useState(false);
  const [togglingBlock, setTogglingBlock] = useState(false);

  const load = () => {
    apiFetch<RiderProfileResponse>(`/riders/${id}/profile/`)
      .then((res) => {
        setProfile(res);
        setErrorMsg('');
      })
      .catch((err) => {
        setProfile(null);
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load rider profile.');
      });
  };

  useEffect(() => {
    load();
  }, [id]);

  const handleIssueNoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssuing(true);
    try {
      await apiFetch(`/riders/${id}/issue_noc/`, {
        method: 'POST',
        body: JSON.stringify({ noc_notes: nocNotes }),
      });
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to issue NOC.');
    } finally {
      setIssuing(false);
    }
  };

  const handleKycDecision = async (status: 'approved' | 'rejected') => {
    try {
      await apiFetch(`/riders/${id}/kyc/`, {
        method: 'POST',
        body: JSON.stringify({ status }),
      });
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update KYC status.');
    }
  };

  const handleToggleBlock = async () => {
    setTogglingBlock(true);
    try {
      await apiFetch(`/riders/${id}/toggle_block/`, { method: 'POST' });
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update block status.');
    } finally {
      setTogglingBlock(false);
    }
  };

  const openEditModal = () => {
    if (!profile) return;
    setEditForm({
      full_name: profile.rider.full_name,
      phone: profile.rider.phone,
      email: profile.rider.email || '',
      kyc_status: profile.rider.kyc_status || 'pending',
    });
    setEditOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await apiFetch(`/riders/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditOpen(false);
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to update rider details.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleKycUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingKyc(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      await apiFetch(`/riders/${id}/`, {
        method: 'PATCH',
        body: JSON.stringify({ kyc_document_url: dataUrl }),
      });
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload KYC document.');
    } finally {
      setUploadingKyc(false);
      e.target.value = '';
    }
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    setSavingAdjust(true);
    const endpoint = adjustTarget === 'wallet' ? `/riders/${id}/adjust_wallet/` : `/riders/${id}/adjust_deposit/`;
    try {
      await apiFetch(endpoint, {
        method: 'POST',
        body: JSON.stringify({
          direction: adjustForm.direction,
          amount: Number(adjustForm.amount || 0),
          notes: adjustForm.notes,
        }),
      });
      setAdjustTarget(null);
      setAdjustForm({ direction: 'credit', amount: '', notes: '' });
      load();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Adjustment failed.');
    } finally {
      setSavingAdjust(false);
    }
  };

  if (!profile) {
    return (
      <AppShell>
        <div className="border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">
          {errorMsg || 'Loading rider profile...'}
        </div>
      </AppShell>
    );
  }

  const { rider, rentals, services, transactions, summary } = profile;
  const totalDues = summary?.total_dues ?? rentals.reduce((s, r) => s + Number(r.due_amount || 0), 0);
  const rentalDues = summary?.rental_dues ?? rentals.reduce((s, r) => s + Number(r.due_amount || 0), 0);
  const serviceDues = summary?.service_dues ?? 0;
  const totalPaid = summary?.total_rent_paid ?? rentals.reduce((s, r) => s + Number(r.total_paid || 0), 0);

  return (
    <AppShell noPadding>
      {/* Top Navbar */}
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          <button
            type="button"
            onClick={() => router.push('/riders')}
            className="flex h-full items-center gap-1.5 border-r border-slate-800 px-4 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <ArrowLeft size={14} /> Riders
          </button>
          {[
            { id: 'overview', label: 'Overview & KYC / NOC', icon: <FileCheck size={14} /> },
            { id: 'rentals', label: `Rentals & Dues (${rentals.length})`, icon: <Bike size={14} /> },
            { id: 'services', label: `Service & Parts (${services.length})`, icon: <Wrench size={14} /> },
            { id: 'transactions', label: `Transactions (${transactions.length})`, icon: <Receipt size={14} /> },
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
            onClick={openEditModal}
            className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700"
          >
            <Pencil size={12} /> Edit
          </button>
          <button
            type="button"
            onClick={handleToggleBlock}
            disabled={togglingBlock}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white ${
              rider.is_blocked ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {rider.is_blocked ? <ShieldCheck size={13} /> : <ShieldBan size={13} />}
            {togglingBlock ? '...' : rider.is_blocked ? 'Unblock' : 'Block'}
          </button>
        </div>
      </div>

      <div className="p-6">
        {errorMsg && (
          <div className="mb-4 border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        {/* Rider Header & KPI Strip */}
        <div className="mb-5 border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-extrabold text-slate-900">{rider.full_name}</h2>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold uppercase ${
                    rider.kyc_status === 'approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : rider.kyc_status === 'rejected'
                        ? 'bg-rose-50 text-rose-700'
                        : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  KYC: {rider.kyc_status}
                </span>
                {rider.is_blocked && (
                  <span className="bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                    Blocked
                  </span>
                )}
                {summary?.active_vehicle_id && (
                  <Link
                    href={`/fleet/${summary.active_vehicle_id}`}
                    className="inline-flex items-center gap-1 bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-sky-700 hover:underline"
                  >
                    <Bike size={12} /> Active EV: {summary.active_vehicle_code}
                  </Link>
                )}
              </div>
              <div className="mt-1 text-xs text-slate-600">
                Phone: <strong>{rider.phone}</strong> • Email: {rider.email || '—'} • Joined:{' '}
                {new Date(rider.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </div>

            {rider.kyc_status === 'pending' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleKycDecision('approved')}
                  className="inline-flex items-center gap-1 bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
                >
                  <Check size={13} /> Approve KYC
                </button>
                <button
                  type="button"
                  onClick={() => handleKycDecision('rejected')}
                  className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                >
                  <X size={13} /> Reject KYC
                </button>
              </div>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-5">
            <div className="bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500">Wallet Balance</div>
              <div className="mt-0.5 text-base font-extrabold text-emerald-600">
                ₹{Number(rider.wallet_balance).toLocaleString('en-IN')}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAdjustForm({ direction: 'credit', amount: '', notes: '' });
                  setAdjustTarget('wallet');
                }}
                className="mt-2 inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <Wallet size={10} /> Credit / Debit
              </button>
            </div>
            <div className="bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500">Security Deposit</div>
              <div className="mt-0.5 text-base font-extrabold text-slate-900">
                ₹{Number(rider.security_deposit).toLocaleString('en-IN')}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAdjustForm({ direction: 'credit', amount: '', notes: '' });
                  setAdjustTarget('deposit');
                }}
                className="mt-2 inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-700 hover:bg-slate-100"
              >
                <Wallet size={10} /> Credit / Debit
              </button>
            </div>
            <div className="bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500">Total Rent Paid</div>
              <div className="mt-0.5 text-base font-extrabold text-emerald-600">₹{totalPaid.toLocaleString('en-IN')}</div>
              <div className="mt-1 text-[10px] text-slate-400">{rentals.length} Contract(s)</div>
            </div>
            <div className="bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500">Total Dues</div>
              <div className={`mt-0.5 text-base font-extrabold ${totalDues > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                ₹{totalDues.toLocaleString('en-IN')}
              </div>
              <div className="mt-1 text-[10px] text-slate-500">
                Rent: ₹{rentalDues.toLocaleString('en-IN')} • Svc: ₹{serviceDues.toLocaleString('en-IN')}
              </div>
            </div>
            <div className="bg-slate-50 p-3">
              <div className="text-[11px] font-semibold text-slate-500">NOC Status</div>
              <div className={`mt-0.5 text-sm font-extrabold ${rider.noc_issued ? 'text-emerald-700' : 'text-slate-600'}`}>
                {rider.noc_issued ? rider.noc_number : 'Not Issued'}
              </div>
              <div className="mt-1 text-[10px] text-slate-400">{services.length} Service Ticket(s)</div>
            </div>
          </div>
        </div>

        {/* TAB: VEHICLE HANDOVER & ACTIVITY TIMELINE */}
        <div className="mb-4 flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Overview & KYC' },
            { id: 'contacts', label: 'Contacts' },
            { id: 'timeline', label: 'Handover & Activity Timeline' },
            { id: 'rentals', label: `Rentals (${rentals.length})` },
            { id: 'services', label: `Services (${services.length})` },
            { id: 'transactions', label: `Transactions (${transactions.length})` },
          ].map((tItem) => (
            <button
              key={tItem.id}
              type="button"
              onClick={() => setTab(tItem.id as typeof tab)}
              className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                tab === tItem.id
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tItem.label}
            </button>
          ))}
        </div>

        {tab === 'contacts' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-3 text-sm font-extrabold text-slate-900">Rider Contacts &amp; Emergency Info</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="text-[11px] font-semibold text-slate-500">Primary Phone</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">{rider.phone || '—'}</div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="text-[11px] font-semibold text-slate-500">Email</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">{rider.email || '—'}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'timeline' && (
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="mb-4 text-sm font-extrabold text-slate-900">
              Vehicle Handover &amp; Lifecycle Timeline
            </h3>
            {(() => {
              const events: { date: string; title: string; detail: string; tone: string }[] = [];
              if (rider.created_at) {
                events.push({
                  date: rider.created_at,
                  title: 'Rider Registered',
                  detail: `KYC Status: ${rider.kyc_status}`,
                  tone: 'bg-slate-500',
                });
              }
              rentals.forEach((r) => {
                events.push({
                  date: r.start_date || r.created_at || '',
                  title: `Vehicle Assigned (${r.vehicle_code || `#${r.vehicle}`})`,
                  detail: `Plan: ${r.plan_name || 'Rental'} • Status: ${r.status} • Paid: ₹${Number(r.total_paid || 0).toLocaleString('en-IN')}`,
                  tone: 'bg-blue-600',
                });
                if (r.end_date) {
                  events.push({
                    date: r.end_date,
                    title: `Vehicle Returned (${r.vehicle_code || `#${r.vehicle}`})`,
                    detail: `Final Status: ${r.status}`,
                    tone: 'bg-emerald-600',
                  });
                }
              });
              services.forEach((s) => {
                events.push({
                  date: s.created_at || '',
                  title: `Service Ticket: ${s.service_type}`,
                  detail: `Status: ${s.status}${s.notes ? ` • ${s.notes}` : ''}`,
                  tone: 'bg-amber-500',
                });
              });
              if (rider.noc_issued) {
                events.push({
                  date: rider.created_at || new Date().toISOString(),
                  title: `NOC Issued (${rider.noc_number})`,
                  detail: rider.noc_notes || 'All dues cleared.',
                  tone: 'bg-emerald-700',
                });
              }
              events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

              if (events.length === 0) {
                return <div className="py-8 text-center text-xs text-slate-400">No lifecycle events recorded yet.</div>;
              }
              return (
                <div className="relative space-y-4 border-l-2 border-slate-200 pl-5">
                  {events.map((ev, idx) => (
                    <div key={idx} className="relative">
                      <span className={`absolute -left-[25px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${ev.tone}`} />
                      <div className="text-[11px] font-semibold text-slate-400">
                        {ev.date ? new Date(ev.date).toLocaleString('en-IN') : '—'}
                      </div>
                      <div className="text-sm font-bold text-slate-900">{ev.title}</div>
                      <div className="text-xs text-slate-600">{ev.detail}</div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 1: OVERVIEW & KYC / NOC */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {/* KYC Documents */}
            <div className="border border-slate-200 bg-white p-5 lg:col-span-2">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                  <FileText size={16} className="text-emerald-600" /> Rider KYC &amp; Identity Documents
                </h3>
                <label className="inline-flex cursor-pointer items-center gap-1.5 border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                  <Upload size={13} />
                  {uploadingKyc ? 'Uploading...' : rider.kyc_document_url ? 'Replace KYC File' : 'Upload KYC File'}
                  <input type="file" accept="image/*,.pdf" onChange={handleKycUpload} disabled={uploadingKyc} className="hidden" />
                </label>
              </div>

              {rider.kyc_document_url ? (
                <div className="border border-slate-200 bg-slate-50 p-4">
                  {rider.kyc_document_url.startsWith('data:image') ? (
                    <img
                      src={rider.kyc_document_url}
                      alt="Rider KYC Document"
                      className="max-h-72 border border-slate-200 bg-white object-contain"
                    />
                  ) : (
                    <a
                      href={rider.kyc_document_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 bg-slate-900 px-3.5 py-2 text-xs font-bold text-white"
                    >
                      Open Uploaded KYC Document
                    </a>
                  )}
                </div>
              ) : (
                <div className="border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-xs text-slate-400">
                  No KYC document uploaded yet. Upload Aadhaar, Driving License, or Photo ID above.
                </div>
              )}

              {/* Dues Alert Summary */}
              {totalDues > 0 && (
                <div className="mt-4 flex items-center justify-between border border-rose-200 bg-rose-50 p-3 text-xs">
                  <span className="inline-flex items-center gap-2 font-bold text-rose-800">
                    <AlertTriangle size={15} /> Outstanding Dues: ₹{totalDues.toLocaleString('en-IN')}
                  </span>
                  <button
                    type="button"
                    onClick={() => setTab('rentals')}
                    className="bg-rose-600 px-3 py-1 text-[11px] font-bold text-white"
                  >
                    View &amp; Collect Dues
                  </button>
                </div>
              )}
            </div>

            {/* NOC Section */}
            <div className="border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                  <FileCheck size={16} className="text-emerald-600" /> Rider NOC Certificate
                </h3>
                <span className={`px-2 py-0.5 text-[10px] font-bold uppercase ${rider.noc_issued ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {rider.noc_issued ? 'Issued' : 'Not Issued'}
                </span>
              </div>

              {rider.noc_issued ? (
                <div className="border border-emerald-200 bg-emerald-50 p-3.5 text-xs">
                  <div className="font-extrabold text-emerald-800">{rider.noc_number}</div>
                  <div className="mt-1 text-emerald-700">{rider.noc_notes}</div>
                  {rider.noc_issued_at && (
                    <div className="mt-2 text-[11px] text-emerald-600">
                      Issued on {new Date(rider.noc_issued_at).toLocaleDateString('en-IN')}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      openNocCertificateWindow({
                        nocNumber: rider.noc_number || `NOC-${rider.id}`,
                        riderName: rider.full_name,
                        riderPhone: rider.phone,
                        issuedDate: rider.noc_issued_at
                          ? new Date(rider.noc_issued_at).toLocaleDateString('en-IN')
                          : new Date().toLocaleDateString('en-IN'),
                        notes: rider.noc_notes || 'All dues cleared.',
                      })
                    }
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Printer size={13} /> Print NOC Certificate
                  </button>
                </div>
              ) : (
                <form onSubmit={handleIssueNoc} className="flex flex-col gap-2.5">
                  <textarea
                    rows={4}
                    value={nocNotes}
                    onChange={(e) => setNocNotes(e.target.value)}
                    className="w-full border border-slate-300 p-2 text-xs text-slate-900"
                    placeholder="Clearance / NOC remarks..."
                  />
                  <button
                    type="submit"
                    disabled={issuing}
                    className="bg-emerald-500 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                  >
                    {issuing ? 'Issuing...' : 'Issue NOC to Rider'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: RENTALS & DUES */}
        {tab === 'rentals' && (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Contract</th>
                  <th className="px-4 py-3 font-bold">Vehicle</th>
                  <th className="px-4 py-3 font-bold">Plan &amp; Cycle</th>
                  <th className="px-4 py-3 font-bold">Start / End</th>
                  <th className="px-4 py-3 font-bold">Paid</th>
                  <th className="px-4 py-3 font-bold">Due</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {rentals.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 font-bold text-slate-900">#{r.id}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700">
                      {r.vehicle ? <Link href={`/fleet/${r.vehicle}`} className="hover:underline">{r.vehicle_code}</Link> : 'Unassigned'}
                    </td>
                    <td className="px-4 py-3">{r.plan_name || 'Standard'} ({r.billing_cycle || 'weekly'})</td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—'} →{' '}
                      {r.end_date ? new Date(r.end_date).toLocaleDateString('en-IN') : 'Ongoing'}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(r.total_paid).toLocaleString('en-IN')}</td>
                    <td className={`px-4 py-3 font-bold ${Number(r.due_amount) > 0 ? 'text-rose-600' : 'text-slate-400'}`}>
                      ₹{Number(r.due_amount).toLocaleString('en-IN')}
                    </td>
                    <td className="px-4 py-3 uppercase">{r.status} • {r.payment_status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openRentInvoiceWindow({
                            receiptNumber: `INV-${r.id}`,
                            date: r.start_date ? new Date(r.start_date).toLocaleDateString('en-IN') : '—',
                            riderName: rider.full_name,
                            riderPhone: rider.phone,
                            vehicleCode: r.vehicle_code || 'Unassigned',
                            planName: r.plan_name || 'Standard Plan',
                            amountPaid: Number(r.total_paid),
                            dueRemaining: Number(r.due_amount || 0),
                            paymentMode: 'Ledger',
                            paymentStatus: r.payment_status,
                            remarks: `Contract status: ${r.status}`,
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
                    <td colSpan={8} className="py-8 text-center text-slate-400">No rental contracts found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 3: SERVICE & PARTS */}
        {tab === 'services' && (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Vehicle</th>
                  <th className="px-4 py-3 font-bold">Service &amp; Parts</th>
                  <th className="px-4 py-3 font-bold">Tech / Fixed By</th>
                  <th className="px-4 py-3 font-bold">Billed To</th>
                  <th className="px-4 py-3 font-bold">Amount</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {new Date(s.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">{s.vehicle_code}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{s.service_type}</div>
                      <div className="text-[11px] text-slate-500">{s.parts_summary || '—'}</div>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-600">
                      <div>Assigned: {s.assigned_technician_name ? `@${s.assigned_technician_name}` : '—'}</div>
                      <div>Fixed: {s.completed_by_name ? `@${s.completed_by_name}` : '—'}</div>
                    </td>
                    <td className="px-4 py-3 uppercase">{s.billed_to}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(s.total_amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 uppercase">{s.status} • {s.payment_status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openServiceInvoiceWindow({
                            receiptNumber: `SVC-${s.id}`,
                            date: new Date(s.created_at).toLocaleDateString('en-IN'),
                            riderName: rider.full_name,
                            riderPhone: rider.phone,
                            vehicleCode: s.vehicle_code,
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
                    <td colSpan={8} className="py-8 text-center text-slate-400">No service tickets found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 4: TRANSACTIONS LEDGER */}
        {tab === 'transactions' && (
          <div className="overflow-x-auto border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-4 py-3 font-bold">Date</th>
                  <th className="px-4 py-3 font-bold">Category</th>
                  <th className="px-4 py-3 font-bold">Type</th>
                  <th className="px-4 py-3 font-bold">Amount</th>
                  <th className="px-4 py-3 font-bold">Mode</th>
                  <th className="px-4 py-3 font-bold">Reference &amp; Notes</th>
                  <th className="px-4 py-3 text-right font-bold">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr key={t.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {new Date(t.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-4 py-3 font-bold uppercase text-slate-900">{t.category}</td>
                    <td className="px-4 py-3 uppercase">
                      <span className={`px-2 py-0.5 text-[10px] font-bold ${t.direction === 'credit' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                        {t.direction}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums text-emerald-600">₹{Number(t.amount).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 uppercase">{t.payment_mode}</td>
                    <td className="px-4 py-3 text-slate-500">{t.reference || '—'} {t.notes ? `• ${t.notes}` : ''}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          openTransactionReceiptWindow({
                            receiptNumber: t.reference || `TXN-${t.id}`,
                            date: new Date(t.created_at).toLocaleDateString('en-IN'),
                            riderName: rider.full_name,
                            riderPhone: rider.phone,
                            vehicleCode: 'Rider Ledger',
                            planName: `${t.category.toUpperCase()} (${t.direction.toUpperCase()})`,
                            amountPaid: Number(t.amount),
                            paymentMode: t.payment_mode,
                            remarks: t.notes,
                          })
                        }
                        className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Printer size={11} /> Receipt
                      </button>
                    </td>
                  </tr>
                ))}
                {transactions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">No transactions recorded.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Rider Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold text-slate-900">Edit Rider Details</h3>
              <button type="button" onClick={() => setEditOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Full Name</label>
                <input
                  required
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Phone</label>
                <input
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Email</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-slate-900"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">KYC Status</label>
                <select
                  value={editForm.kyc_status}
                  onChange={(e) => setEditForm({ ...editForm, kyc_status: e.target.value })}
                  className="w-full border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="bg-slate-900 px-4 py-2 font-bold text-white hover:bg-slate-800"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Wallet / Deposit Adjustment Modal */}
      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white p-5">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-extrabold uppercase text-slate-900">
                Adjust {adjustTarget === 'wallet' ? 'Wallet Balance' : 'Security Deposit'}
              </h3>
              <button type="button" onClick={() => setAdjustTarget(null)} className="text-slate-400 hover:text-slate-700">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveAdjustment} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Direction</label>
                <select
                  value={adjustForm.direction}
                  onChange={(e) => setAdjustForm({ ...adjustForm, direction: e.target.value as 'credit' | 'debit' })}
                  className="w-full border border-slate-300 bg-white px-3 py-2 text-slate-900"
                >
                  <option value="credit">Credit (+)</option>
                  <option value="debit">Debit (-)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Amount (₹)</label>
                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  value={adjustForm.amount}
                  onChange={(e) => setAdjustForm({ ...adjustForm, amount: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-slate-900"
                  placeholder="Enter amount"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold text-slate-700">Notes / Reference</label>
                <input
                  value={adjustForm.notes}
                  onChange={(e) => setAdjustForm({ ...adjustForm, notes: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2 text-slate-900"
                  placeholder="Reason for adjustment..."
                />
              </div>
              <div className="mt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustTarget(null)}
                  className="border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAdjust}
                  className="bg-emerald-500 px-4 py-2 font-bold text-white hover:bg-emerald-600"
                >
                  {savingAdjust ? 'Applying...' : 'Apply Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}

export default function RiderDetailPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-slate-500">Loading rider...</div>}>
      <RiderDetailInner />
    </Suspense>
  );
}
