'use client';

import React, { useEffect, useState } from 'react';
import { Wrench, Package, ClipboardList, Layers, RefreshCw, Plus, Check, CheckCircle, Receipt, Trash2, Pencil, Upload } from 'lucide-react';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import ReceiptModal from '@/components/ReceiptModal';
import { apiFetch } from '@/lib/api';
import type { ReceiptPayload } from '@/lib/invoices';
import type { ServiceTicket, StaffMember, SparePart, ServiceCatalogItem } from '@/types/fleet';

export default function ServicesPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<ServiceTicket[]>([]);
  const [technicians, setTechnicians] = useState<StaffMember[]>([]);
  const [parts, setParts] = useState<SparePart[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);
  const [tab, setTab] = useState<'tickets' | 'parts_only' | 'parts' | 'catalog'>('tickets');
  const [search, setSearch] = useState('');

  // Add / Edit Part / Catalog item state
  const [showAdd, setShowAdd] = useState(false);
  const [newPart, setNewPart] = useState({ name: '', category: 'General & Consumables', hsn_code: '', gst_percent: '18', unit_price: '', stock_qty: '10', image_url: '' });
  const [newService, setNewService] = useState({ name: '', category: 'General Service', base_price: '' });
  const [editingPartId, setEditingPartId] = useState<number | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [receiptData, setReceiptData] = useState<ReceiptPayload | null>(null);

  const load = () => {
    Promise.all([
      apiFetch<ServiceTicket[]>('/services/').catch(() => []),
      apiFetch<StaffMember[]>('/staff/').catch(() => []),
      apiFetch<SparePart[]>('/parts/').catch(() => []),
      apiFetch<ServiceCatalogItem[]>('/service-catalog/').catch(() => []),
    ]).then(([t, staff, p, c]) => {
      setTickets(t);
      setTechnicians(staff.filter((s) => s.role === 'technician' && s.is_active));
      setParts(p);
      setCatalog(c);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const markTicketPaid = async (id: number) => {
    await apiFetch(`/services/${id}/mark_paid/`, { method: 'POST', body: JSON.stringify({ payment_mode: 'cash' }) }).catch(() => null);
    load();
  };

  const assignTechnician = async (id: number, techId: string) => {
    await apiFetch(`/services/${id}/assign_technician/`, {
      method: 'POST',
      body: JSON.stringify({ technician_id: techId ? Number(techId) : null }),
    }).catch(() => null);
    load();
  };

  const markFixed = async (id: number) => {
    await apiFetch(`/services/${id}/mark_fixed/`, { method: 'POST', body: JSON.stringify({}) }).catch(() => null);
    load();
  };

  const combineAndFinalize = async (t: ServiceTicket) => {
    await apiFetch(`/services/${t.id}/combine_and_complete/`, {
      method: 'POST',
      body: JSON.stringify({ payment_mode: t.payment_mode || 'cash' }),
    }).catch(() => null);
    load();
  };

  const handlePartImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setNewPart((prev) => ({ ...prev, image_url: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleCreateItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'parts') {
      const payload = {
        ...newPart,
        unit_price: Number(newPart.unit_price),
        stock_qty: Number(newPart.stock_qty),
        gst_percent: Number(newPart.gst_percent || 18),
      };
      if (editingPartId) {
        await apiFetch(`/parts/${editingPartId}/`, { method: 'PATCH', body: JSON.stringify(payload) });
        setEditingPartId(null);
      } else {
        await apiFetch('/parts/', { method: 'POST', body: JSON.stringify(payload) });
      }
      setNewPart({ name: '', category: 'General & Consumables', hsn_code: '', gst_percent: '18', unit_price: '', stock_qty: '10', image_url: '' });
    } else if (tab === 'catalog') {
      const payload = { ...newService, base_price: Number(newService.base_price) };
      if (editingServiceId) {
        await apiFetch(`/service-catalog/${editingServiceId}/`, { method: 'PATCH', body: JSON.stringify(payload) });
        setEditingServiceId(null);
      } else {
        await apiFetch('/service-catalog/', { method: 'POST', body: JSON.stringify(payload) });
      }
      setNewService({ name: '', category: 'General Service', base_price: '' });
    }
    setShowAdd(false);
    load();
  };

  const deletePart = async (id: number) => {
    await apiFetch(`/parts/${id}/`, { method: 'DELETE' }).catch(() => null);
    load();
  };

  const deleteCatalogItem = async (id: number) => {
    await apiFetch(`/service-catalog/${id}/`, { method: 'DELETE' }).catch(() => null);
    load();
  };

  const partsOnlyTickets = tickets.filter((t) => t.status === 'parts_only' || t.payment_status === 'partial');
  const pendingRider = tickets.filter((t) => t.billed_to === 'rider' && t.payment_status !== 'paid');
  const pendingSum = pendingRider.reduce((s, t) => s + Number(t.total_amount), 0);
  const totalSpent = tickets.reduce((s, t) => s + Number(t.total_amount), 0);

  const visibleTickets = tickets.filter((t) => {
    if (tab === 'parts_only' && t.status !== 'parts_only' && t.payment_status !== 'partial') return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return t.vehicle_code.toLowerCase().includes(q) || t.service_type.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <AppShell noPadding>
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900">
        <div className="flex items-stretch overflow-x-auto">
          {[
            { id: 'tickets', label: `Service Tickets (${tickets.length})`, icon: <Wrench size={15} /> },
            { id: 'parts_only', label: `Parts Only (${partsOnlyTickets.length})`, icon: <Layers size={15} /> },
            { id: 'parts', label: `Spare Parts (${parts.length})`, icon: <Package size={15} /> },
            { id: 'catalog', label: `Service Catalog (${catalog.length})`, icon: <ClipboardList size={15} /> },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id as typeof tab);
                setShowAdd(false);
              }}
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
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-700">
            <RefreshCw size={13} /> Refresh
          </button>
          {tab === 'parts' || tab === 'catalog' ? (
            <button type="button" onClick={() => setShowAdd((p) => !p)} className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600">
              <Plus size={13} /> {tab === 'parts' ? 'Add Spare Part' : 'Add Service Item'}
            </button>
          ) : (
            <button type="button" onClick={() => router.push('/operations')} className="inline-flex items-center gap-1.5 bg-emerald-500 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600">
              <Plus size={13} /> Record Service
            </button>
          )}
        </div>
      </div>

      <div className="p-6">
        {(tab === 'tickets' || tab === 'parts_only') && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                placeholder="Search vehicle or service..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-64 border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              />
              <div className="flex gap-4 text-xs">
                <span className="border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
                  Pending Rider Bills: <strong className="text-amber-600">₹{pendingSum.toLocaleString('en-IN')}</strong>
                </span>
                <span className="border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
                  Total Maintenance: <strong className="text-emerald-600">₹{totalSpent.toLocaleString('en-IN')}</strong>
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="px-4 py-3 font-bold">Photo</th>
                    <th className="px-4 py-3 font-bold">Vehicle</th>
                    <th className="px-4 py-3 font-bold">Service &amp; Parts</th>
                    <th className="px-4 py-3 font-bold">Technician</th>
                    <th className="px-4 py-3 font-bold">Completed By</th>
                    <th className="px-4 py-3 font-bold">Total / Paid</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleTickets.map((t) => (
                    <tr key={t.id} className="border-b border-slate-100">
                      <td className="px-4 py-2">
                        {t.image_url ? (
                          <img src={t.image_url} alt={t.vehicle_code} className="h-9 w-12 border border-slate-200 object-cover" />
                        ) : (
                          <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400"><Wrench size={14} /></div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{t.vehicle_code}</div>
                        <div className="text-[11px] text-slate-500">{t.rider_name || 'Company'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{t.service_type}</div>
                        <div className="text-[11px] text-slate-500">{t.parts_summary || 'No parts'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={t.assigned_technician || ''}
                          onChange={(e) => assignTechnician(t.id, e.target.value)}
                          className="border border-slate-300 bg-white px-2 py-1 text-[11px] text-slate-900"
                        >
                          <option value="">Unassigned</option>
                          {technicians.map((tech) => (
                            <option key={tech.id} value={tech.id}>
                              @{tech.username}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-[11px] font-semibold text-slate-700">
                        {t.completed_by_name ? `@${t.completed_by_name}` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold tabular-nums text-emerald-600">₹{Number(t.total_amount).toLocaleString('en-IN')}</div>
                        {Number(t.parts_paid_amount || 0) > 0 && t.payment_status === 'partial' && (
                          <div className="text-[10px] font-semibold text-amber-700">
                            Parts Paid: ₹{Number(t.parts_paid_amount).toLocaleString('en-IN')}
                          </div>
                        )}
                        <div className="text-[10px] uppercase text-slate-500">{t.billed_to} • {t.payment_status}</div>
                      </td>
                      <td className="px-4 py-3 uppercase">
                        <span className={`px-2 py-0.5 text-[10px] font-bold ${
                          t.status === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex flex-wrap justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setReceiptData({
                                receiptNumber: `SVC-${t.id}`,
                                date: new Date(t.created_at).toLocaleDateString('en-IN'),
                                riderName: t.rider_name || 'Company Expense',
                                riderPhone: t.rider_phone || '',
                                vehicleCode: t.vehicle_code,
                                planName: t.service_type,
                                amountPaid: Number(t.total_amount),
                                paymentMode: t.payment_mode,
                                remarks: t.parts_summary || t.notes || '',
                              })
                            }
                            className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                          >
                            <Receipt size={11} /> Receipt
                          </button>
                          {(t.status === 'parts_only' || t.payment_status === 'partial') && (
                            <button
                              type="button"
                              onClick={() => combineAndFinalize(t)}
                              className="inline-flex items-center gap-1 bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                            >
                              Combine &amp; Finalize
                            </button>
                          )}
                          {t.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => markFixed(t.id)}
                              className="inline-flex items-center gap-1 border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                            >
                              <CheckCircle size={12} /> Mark Fixed
                            </button>
                          )}
                          {t.payment_status === 'pending' && (
                            <button
                              type="button"
                              onClick={() => markTicketPaid(t.id)}
                              className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white"
                            >
                              <Check size={12} /> Mark Paid
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {visibleTickets.length === 0 && (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-slate-400">No service tickets found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {(tab === 'parts' || tab === 'catalog') && (
          <>
            {showAdd && (
              <form onSubmit={handleCreateItem} className="mb-5 grid grid-cols-1 gap-3 border border-slate-200 bg-white p-4 sm:grid-cols-4">
                {tab === 'parts' ? (
                  <>
                    <input required placeholder="Part Name *" value={newPart.name} onChange={(e) => setNewPart({ ...newPart, name: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                    <input placeholder="HSN Code (e.g. 8714)" value={newPart.hsn_code} onChange={(e) => setNewPart({ ...newPart, hsn_code: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                    <select value={newPart.gst_percent} onChange={(e) => setNewPart({ ...newPart, gst_percent: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
                      <option value="0">GST 0%</option>
                      <option value="5">GST 5%</option>
                      <option value="12">GST 12%</option>
                      <option value="18">GST 18%</option>
                      <option value="28">GST 28%</option>
                    </select>
                    <input required type="number" placeholder="Price (₹)" value={newPart.unit_price} onChange={(e) => setNewPart({ ...newPart, unit_price: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                    <input required type="number" placeholder="Stock Qty" value={newPart.stock_qty} onChange={(e) => setNewPart({ ...newPart, stock_qty: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                    <label className="flex cursor-pointer items-center justify-center gap-1.5 border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                      <Upload size={13} />
                      <span>{newPart.image_url ? 'Photo Selected' : 'Part Photo'}</span>
                      <input type="file" accept="image/*" onChange={handlePartImage} className="hidden" />
                    </label>
                  </>
                ) : (
                  <>
                    <input required placeholder="Service Name" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                    <input placeholder="Category" value={newService.category} onChange={(e) => setNewService({ ...newService, category: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                    <input required type="number" placeholder="Base Price (₹)" value={newService.base_price} onChange={(e) => setNewService({ ...newService, base_price: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />
                  </>
                )}
                <button type="submit" className="bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600">
                  Save
                </button>
              </form>
            )}

            <div className="overflow-x-auto border border-slate-200 bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    {tab === 'parts' ? (
                      <>
                        <th className="px-4 py-3 font-bold">Photo</th>
                        <th className="px-4 py-3 font-bold">Part Name</th>
                        <th className="px-4 py-3 font-bold">HSN Code</th>
                        <th className="px-4 py-3 font-bold">GST %</th>
                        <th className="px-4 py-3 font-bold">Price</th>
                        <th className="px-4 py-3 font-bold">Stock</th>
                        <th className="px-4 py-3 text-right font-bold">Actions</th>
                      </>
                    ) : (
                      <>
                        <th className="px-4 py-3 font-bold">Service Name</th>
                        <th className="px-4 py-3 font-bold">Category</th>
                        <th className="px-4 py-3 font-bold">Base Price</th>
                        <th className="px-4 py-3 text-right font-bold">Actions</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {tab === 'parts' && parts.map((p) => (
                    <tr key={p.id} className="border-b border-slate-100">
                      <td className="px-4 py-2">
                        {p.image_url ? (
                          <img src={p.image_url} alt={p.name} className="h-9 w-12 border border-slate-200 object-cover" />
                        ) : (
                          <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400"><Package size={14} /></div>
                        )}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">{p.name}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{p.hsn_code || '—'}</td>
                      <td className="px-4 py-3 font-semibold text-slate-700">{Number(p.gst_percent ?? 18)}%</td>
                      <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(p.unit_price).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3">{p.stock_qty}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPartId(p.id);
                              setNewPart({
                                name: p.name,
                                category: p.category,
                                hsn_code: p.hsn_code || '',
                                gst_percent: String(p.gst_percent ?? '18'),
                                unit_price: String(p.unit_price),
                                stock_qty: String(p.stock_qty),
                                image_url: p.image_url || '',
                              });
                              setShowAdd(true);
                            }}
                            className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700"
                          >
                            <Pencil size={11} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePart(p.id)}
                            className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600"
                          >
                            <Trash2 size={11} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {tab === 'catalog' && catalog.map((c) => (
                    <tr key={c.id} className="border-b border-slate-100">
                      <td className="px-4 py-3 font-bold text-slate-900">{c.name}</td>
                      <td className="px-4 py-3">{c.category}</td>
                      <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(c.base_price).toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingServiceId(c.id);
                              setNewService({ name: c.name, category: c.category, base_price: String(c.base_price) });
                              setShowAdd(true);
                            }}
                            className="inline-flex items-center gap-1 border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700"
                          >
                            <Pencil size={11} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCatalogItem(c.id)}
                            className="inline-flex items-center gap-1 border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600"
                          >
                            <Trash2 size={11} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      <ReceiptModal open={Boolean(receiptData)} onClose={() => setReceiptData(null)} data={receiptData} />
    </AppShell>
  );
}
