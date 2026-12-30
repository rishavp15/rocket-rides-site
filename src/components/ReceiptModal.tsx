'use client';

import React from 'react';
import { Printer, Share2, X, CheckCircle } from 'lucide-react';
import { openInvoiceByType, type ReceiptPayload } from '@/lib/invoices';

export default function ReceiptModal({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: ReceiptPayload | null;
}) {
  if (!open || !data) return null;

  const shareWhatsApp = () => {
    const phone = data.riderPhone.replace(/\D/g, '').slice(-10);
    const text = `*ROCKET RIDES - PAYMENT RECEIPT*\nReceipt: ${data.receiptNumber}\nDate: ${data.date}\nRider: ${data.riderName}\nVehicle: ${data.vehicleCode}\nItem/Plan: ${data.planName}\nAmount Paid: Rs.${data.amountPaid.toLocaleString('en-IN')} (${data.paymentMode.toUpperCase()})${data.remarks ? `\nNotes: ${data.remarks}` : ''}\nStatus: ${data.paymentStatus?.toUpperCase() || 'PAID'}`;
    if (phone) {
      window.open(`https://wa.me/91${phone}?text=${encodeURIComponent(text)}`, '_blank');
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-md border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900">
            <CheckCircle size={16} className="text-emerald-600" />
            <span>Payment Receipt</span>
          </div>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-800">
            <X size={17} />
          </button>
        </div>

        <div className="p-5 text-xs">
          <div className="mb-4 flex justify-between border-b border-slate-100 pb-3">
            <div>
              <div className="text-base font-extrabold text-slate-900">
                Rocket <span className="text-emerald-600">Rides</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-500">{data.receiptNumber}</div>
            </div>
            <div className="text-right text-[11px] text-slate-500">{data.date}</div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between"><span className="text-slate-500">Rider / Party</span><span className="font-bold text-slate-900">{data.riderName}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Phone</span><span className="font-semibold text-slate-900">{data.riderPhone || '—'}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Vehicle</span><span className="font-bold text-slate-900">{data.vehicleCode}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Particulars</span><span className="font-semibold text-slate-900">{data.planName}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Mode</span><span className="font-semibold uppercase text-slate-900">{data.paymentMode}</span></div>
            {data.remarks && (
              <div className="mt-1 bg-slate-50 p-2 text-[11px] text-slate-600">
                <strong>Notes:</strong> {data.remarks}
              </div>
            )}
            <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold">
              <span>Amount Paid</span>
              <span className="text-emerald-600">₹{data.amountPaid.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openInvoiceByType(data)}
              className="inline-flex items-center justify-center gap-1.5 border border-slate-300 bg-white py-2 font-bold text-slate-700 hover:bg-slate-50"
            >
              <Printer size={14} /> Print Invoice
            </button>
            <button
              type="button"
              onClick={shareWhatsApp}
              className="inline-flex items-center justify-center gap-1.5 bg-emerald-500 py-2 font-bold text-white hover:bg-emerald-600"
            >
              <Share2 size={14} /> WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
