'use client';

import React, { useEffect, useState } from 'react';
import { ClipboardCheck, ShieldCheck, FileCheck2, IndianRupee, Plus } from 'lucide-react';
import AppShell from '@/components/AppShell';
import { apiFetch } from '@/lib/api';
import type { RentalContract } from '@/types/fleet';

interface ReturnInspection {
  id: number;
  rental: number;
  vehicle: number | null;
  rider: number;
  stand: number | null;
  rider_name?: string;
  rider_phone?: string;
  vehicle_code?: string;
  stand_name?: string;
  pda_notes: string;
  damage_report: string;
  reported_by: string;
  security_deposit_held: string | number;
  deduction_amount: string | number;
  refund_amount: string | number;
  security_approval_type: 'pending' | 'full' | 'partial';
  status: 'pda_pending' | 'report_submitted' | 'security_approved' | 'admin_approved' | 'refund_completed';
  noc_issued: boolean;
  noc_number: string;
  created_at: string;
}

export default function ReturnsPage() {
  const [inspections, setInspections] = useState<ReturnInspection[]>([]);
  const [rentals, setRentals] = useState<RentalContract[]>([]);
  const [showStart, setShowStart] = useState(false);
  const [selectedRentalId, setSelectedRentalId] = useState('');
  const [pdaNotes, setPdaNotes] = useState('');
  const [reportTarget, setReportTarget] = useState<ReturnInspection | null>(null);
  const [reportForm, setReportForm] = useState({ reported_by: 'hub', pda_notes: '', damage_report: '', deduction_amount: '0' });

  const loadAll = async () => {
    const [ins, r] = await Promise.all([
      apiFetch<ReturnInspection[]>('/return-inspections/').catch(() => []),
      apiFetch<RentalContract[]>('/rentals/').catch(() => []),
    ]);
    setInspections(ins);
    setRentals(r);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleStartPda = async (e: React.FormEvent) => {
    e.preventDefault();
    const rental = rentals.find((r) => String(r.id) === selectedRentalId);
    if (!rental) return;
    const deposit = Number((rental as unknown as { security_deposit?: number | string; deposit_amount?: number | string }).security_deposit ?? (rental as unknown as { deposit_amount?: number | string }).deposit_amount ?? 0);
    await apiFetch('/return-inspections/', {
      method: 'POST',
      body: JSON.stringify({
        rental: rental.id,
        vehicle: rental.vehicle,
        rider: rental.rider,
        stand: rental.stand,
        pda_notes: pdaNotes,
        security_deposit_held: deposit,
        refund_amount: deposit,
      }),
    });
    setSelectedRentalId('');
    setPdaNotes('');
    setShowStart(false);
    loadAll();
  };

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTarget) return;
    await apiFetch(`/return-inspections/${reportTarget.id}/submit_report/`, {
      method: 'POST',
      body: JSON.stringify(reportForm),
    });
    setReportTarget(null);
    loadAll();
  };

  const handleApproveSecurity = async (item: ReturnInspection, type: 'full' | 'partial') => {
    await apiFetch(`/return-inspections/${item.id}/approve_security/`, {
      method: 'POST',
      body: JSON.stringify({
        security_approval_type: type,
        deduction_amount: type === 'full' ? 0 : item.deduction_amount,
      }),
    });
    loadAll();
  };

  const handleAdminApprove = async (id: number) => {
    await apiFetch(`/return-inspections/${id}/admin_approve/`, { method: 'POST' });
    loadAll();
  };

  const handleCompleteRefund = async (id: number) => {
    await apiFetch(`/return-inspections/${id}/complete_refund/`, { method: 'POST' });
    loadAll();
  };

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-center justify-between border-b border-slate-800 bg-slate-900 px-6">
        <div className="flex items-center gap-2 text-[13px] font-bold text-white">
          <ClipboardCheck size={16} className="text-emerald-400" />
          <span>Return, PDA &amp; Security Refund Pipeline</span>
        </div>
        <button
          type="button"
          onClick={() => setShowStart((p) => !p)}
          className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600"
        >
          <Plus size={14} /> Start Return PDA
        </button>
      </div>

      <div className="p-6">
        {showStart && (
          <form onSubmit={handleStartPda} className="mb-5 grid grid-cols-1 gap-3 border border-slate-200 bg-white p-4 sm:grid-cols-3">
            <select required value={selectedRentalId} onChange={(e) => setSelectedRentalId(e.target.value)} className="border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="">Select Rental / Vehicle to Return</option>
              {rentals.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.vehicle_code || 'No Vehicle'} — {r.rider_name} ({r.status})
                </option>
              ))}
            </select>
            <input placeholder="Initial Hub PDA Notes" value={pdaNotes} onChange={(e) => setPdaNotes(e.target.value)} className="border border-slate-300 px-3 py-2 text-xs" />
            <button type="submit" className="bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">
              Create PDA Record
            </button>
          </form>
        )}

        {reportTarget && (
          <form onSubmit={handleSubmitReport} className="mb-5 border border-slate-200 bg-white p-4">
            <div className="mb-3 text-xs font-bold text-slate-900">
              Submit PDA / Damage Report — {reportTarget.rider_name} ({reportTarget.vehicle_code || 'Vehicle'})
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <select value={reportForm.reported_by} onChange={(e) => setReportForm({ ...reportForm, reported_by: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                <option value="hub">Reported by Hub Operator</option>
                <option value="technician">Reported by Technician</option>
              </select>
              <input placeholder="PDA Inspection Notes" value={reportForm.pda_notes} onChange={(e) => setReportForm({ ...reportForm, pda_notes: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <input placeholder="Damage Report (if any)" value={reportForm.damage_report} onChange={(e) => setReportForm({ ...reportForm, damage_report: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
              <input type="number" min={0} placeholder="Deduction Amount (₹)" value={reportForm.deduction_amount} onChange={(e) => setReportForm({ ...reportForm, deduction_amount: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div className="mt-3 flex gap-2">
              <button type="submit" className="bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">Submit Report</button>
              <button type="button" onClick={() => setReportTarget(null)} className="border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600">Cancel</button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 font-bold">Rider / Vehicle</th>
                <th className="px-4 py-3 font-bold">Hub</th>
                <th className="px-4 py-3 font-bold">Security Held</th>
                <th className="px-4 py-3 font-bold">Deduction / Refund</th>
                <th className="px-4 py-3 font-bold">Stage</th>
                <th className="px-4 py-3 font-bold">NOC</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inspections.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{item.rider_name}</div>
                    <div className="text-[11px] text-slate-500">{item.vehicle_code || '—'} • {item.rider_phone}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.stand_name || '—'}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">₹{item.security_deposit_held}</td>
                  <td className="px-4 py-3">
                    <div className="text-[11px] text-rose-600">Deduct: ₹{item.deduction_amount}</div>
                    <div className="font-bold text-emerald-700">Refund: ₹{item.refund_amount}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                      {item.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                    {item.noc_issued ? item.noc_number : 'Pending'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end gap-1.5">
                      {item.status === 'pda_pending' && (
                        <button
                          type="button"
                          onClick={() => {
                            setReportTarget(item);
                            setReportForm({
                              reported_by: 'hub',
                              pda_notes: item.pda_notes || '',
                              damage_report: item.damage_report || '',
                              deduction_amount: String(item.deduction_amount || 0),
                            });
                          }}
                          className="border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                        >
                          Submit PDA Report
                        </button>
                      )}
                      {item.status === 'report_submitted' && (
                        <>
                          <button type="button" onClick={() => handleApproveSecurity(item, 'full')} className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-600">
                            <ShieldCheck size={11} /> Full Security
                          </button>
                          <button type="button" onClick={() => handleApproveSecurity(item, 'partial')} className="inline-flex items-center gap-1 border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-800 hover:bg-amber-100">
                            Partial Security
                          </button>
                        </>
                      )}
                      {item.status === 'security_approved' && (
                        <button type="button" onClick={() => handleAdminApprove(item.id)} className="inline-flex items-center gap-1 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800">
                          <FileCheck2 size={11} /> Admin Approve &amp; Issue NOC
                        </button>
                      )}
                      {item.status === 'admin_approved' && (
                        <button type="button" onClick={() => handleCompleteRefund(item.id)} className="inline-flex items-center gap-1 bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700">
                          <IndianRupee size={11} /> Mark Refund Paid
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {inspections.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No return PDA records yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AppShell>
  );
}
