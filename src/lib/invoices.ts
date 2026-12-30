export type InvoiceTemplateType = 'rent_payment' | 'service_parts' | 'advance_booking' | 'transaction';

export interface ReceiptPayload {
  receiptNumber: string;
  date: string;
  time?: string;
  riderName: string;
  riderPhone: string;
  vehicleCode: string;
  vehicleModel?: string;
  standName?: string;
  planName: string;
  amountPaid: number;
  paymentMode: string;
  paymentStatus?: string;
  remarks?: string;
  templateType?: InvoiceTemplateType;
  laborCost?: number;
  partsCost?: number;
  partsSummary?: string;
  billedTo?: string;
  technicianName?: string;
  completedByName?: string;
  dueRemaining?: number;
}

export function openPrintableDocument(title: string, bodyHtml: string) {
  const win = window.open('', '_blank', 'width=860,height=920');
  if (!win) return;
  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; color: #0f172a; margin: 0; padding: 28px; background: #f1f5f9; }
    .sheet { max-width: 760px; margin: 0 auto; background: #ffffff; border: 1px solid #cbd5e1; padding: 36px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #0f172a; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-size: 24px; font-weight: 900; letter-spacing: -0.02em; color: #0f172a; }
    .brand span { color: #10b981; }
    .sub { font-size: 11px; color: #64748b; margin-top: 3px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .meta { text-align: right; font-size: 12px; color: #334155; line-height: 1.6; }
    .badge { display: inline-block; padding: 3px 8px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.04em; background: #ecfdf5; color: #047857; border: 1px solid #a7f3d0; }
    .badge-warn { background: #fffbeb; color: #b45309; border-color: #fde68a; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; font-size: 13px; }
    .box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px 16px; }
    .label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 6px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { text-align: left; background: #0f172a; color: #ffffff; padding: 10px 12px; font-size: 11px; text-transform: uppercase; letter-spacing: 0.04em; }
    td { padding: 11px 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    .summary-row { display: flex; justify-content: flex-end; margin-top: 8px; }
    .summary-box { width: 290px; border: 1px solid #cbd5e1; background: #f8fafc; padding: 14px 16px; font-size: 13px; }
    .summary-line { display: flex; justify-content: space-between; margin-bottom: 6px; color: #475569; }
    .summary-total { display: flex; justify-content: space-between; border-top: 2px solid #0f172a; padding-top: 8px; margin-top: 8px; font-size: 16px; font-weight: 900; color: #059669; }
    .remarks { margin-top: 18px; background: #f8fafc; border-left: 3px solid #10b981; padding: 10px 14px; font-size: 12px; color: #334155; }
    .footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid #cbd5e1; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; align-items: flex-end; }
    .sign-line { width: 180px; border-top: 1px solid #334155; padding-top: 4px; text-align: center; font-weight: 700; color: #0f172a; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: none; padding: 16px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    ${bodyHtml}
    <div class="no-print" style="margin-top:24px; display:flex; justify-content:flex-end; gap:10px;">
      <button onclick="window.close()" style="background:#fff;color:#334155;border:1px solid #cbd5e1;padding:10px 16px;font-weight:700;cursor:pointer;">Close</button>
      <button onclick="window.print()" style="background:#10b981;color:#fff;border:none;padding:10px 20px;font-weight:700;cursor:pointer;">Print / Save PDF</button>
    </div>
  </div>
</body>
</html>`);
  win.document.close();
}

export function openRentInvoiceWindow(p: ReceiptPayload) {
  const statusBadge =
    p.paymentStatus && p.paymentStatus !== 'paid'
      ? `<span class="badge badge-warn">${p.paymentStatus}</span>`
      : `<span class="badge">PAID &amp; VERIFIED</span>`;

  openPrintableDocument(
    `Rent Invoice - ${p.receiptNumber}`,
    `<div class="header">
      <div>
        <div class="brand">Rocket <span>Rides</span></div>
        <div class="sub">EV Fleet Rental Tax Invoice &amp; Receipt</div>
      </div>
      <div class="meta">
        <div><strong>Invoice #:</strong> ${p.receiptNumber}</div>
        <div><strong>Date:</strong> ${p.date}${p.time ? ` • ${p.time}` : ''}</div>
        <div style="margin-top:4px;">${statusBadge}</div>
      </div>
    </div>
    <div class="grid">
      <div class="box">
        <div class="label">Billed To Rider</div>
        <div><strong>${p.riderName}</strong></div>
        <div style="color:#475569;margin-top:2px;">Phone: ${p.riderPhone || '—'}</div>
      </div>
      <div class="box">
        <div class="label">Vehicle &amp; Subscription Plan</div>
        <div><strong>${p.vehicleCode}</strong>${p.vehicleModel ? ` (${p.vehicleModel})` : ''}</div>
        <div style="color:#475569;margin-top:2px;">Plan: ${p.planName}${p.standName ? ` • Hub: ${p.standName}` : ''}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>Description</th><th>Payment Mode</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>
        <tr>
          <td>
            <strong>EV Rental Payment (${p.planName})</strong>
            ${p.remarks ? `<div style="font-size:11px;color:#64748b;margin-top:3px;">${p.remarks}</div>` : ''}
          </td>
          <td style="text-transform:uppercase;font-weight:700;">${p.paymentMode}</td>
          <td style="text-align:right;font-weight:800;">₹${p.amountPaid.toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>
    <div class="summary-row">
      <div class="summary-box">
        <div class="summary-line"><span>Amount Paid</span><strong>₹${p.amountPaid.toLocaleString('en-IN')}</strong></div>
        ${typeof p.dueRemaining === 'number' ? `<div class="summary-line"><span>Remaining Due</span><strong style="color:${p.dueRemaining > 0 ? '#dc2626' : '#059669'};">₹${p.dueRemaining.toLocaleString('en-IN')}</strong></div>` : ''}
        <div class="summary-total"><span>Total Paid</span><span>₹${p.amountPaid.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
    <div class="footer">
      <div>
        <div><strong>Rocket Rides EV Fleet Management</strong></div>
        <div>Computer-generated rental receipt. Keep for your records.</div>
      </div>
      <div class="sign-line">Authorized Signatory</div>
    </div>`
  );
}

export function openServiceInvoiceWindow(p: ReceiptPayload) {
  const labor = p.laborCost ?? 0;
  const parts = p.partsCost ?? 0;
  const totalBill = labor + parts > 0 ? labor + parts : p.amountPaid;

  openPrintableDocument(
    `Service Invoice - ${p.receiptNumber}`,
    `<div class="header">
      <div>
        <div class="brand">Rocket <span>Rides</span></div>
        <div class="sub">Workshop Service &amp; Spare Parts Invoice</div>
      </div>
      <div class="meta">
        <div><strong>Job / Invoice #:</strong> ${p.receiptNumber}</div>
        <div><strong>Date:</strong> ${p.date}</div>
        <div style="margin-top:4px;"><span class="badge">${p.paymentStatus || 'RECORDED'}</span></div>
      </div>
    </div>
    <div class="grid">
      <div class="box">
        <div class="label">Customer / Billed Party</div>
        <div><strong>${p.riderName}</strong></div>
        <div style="color:#475569;margin-top:2px;">Phone: ${p.riderPhone || '—'}</div>
        <div style="color:#475569;margin-top:2px;">Billed To: <strong style="text-transform:uppercase;">${p.billedTo || 'company'}</strong></div>
      </div>
      <div class="box">
        <div class="label">Vehicle &amp; Workshop Details</div>
        <div><strong>${p.vehicleCode}</strong>${p.vehicleModel ? ` (${p.vehicleModel})` : ''}</div>
        <div style="color:#475569;margin-top:2px;">Assigned Tech: ${p.technicianName ? `@${p.technicianName}` : '—'}</div>
        <div style="color:#475569;margin-top:2px;">Completed By: ${p.completedByName ? `@${p.completedByName}` : '—'}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>Work / Spare Parts</th><th>Mode</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>
        <tr>
          <td><strong>Service / Labor:</strong> ${p.planName}</td>
          <td style="text-transform:uppercase;">${p.paymentMode}</td>
          <td style="text-align:right;font-weight:700;">₹${labor.toLocaleString('en-IN')}</td>
        </tr>
        <tr>
          <td><strong>Spare Parts Replaced:</strong> ${p.partsSummary || 'None'}</td>
          <td style="text-transform:uppercase;">${p.paymentMode}</td>
          <td style="text-align:right;font-weight:700;">₹${parts.toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>
    <div class="summary-row">
      <div class="summary-box">
        <div class="summary-line"><span>Total Service Bill</span><strong>₹${totalBill.toLocaleString('en-IN')}</strong></div>
        <div class="summary-line"><span>Amount Paid</span><strong>₹${p.amountPaid.toLocaleString('en-IN')}</strong></div>
        ${typeof p.dueRemaining === 'number' && p.dueRemaining > 0 ? `<div class="summary-line"><span>Balance Remaining</span><strong style="color:#dc2626;">₹${p.dueRemaining.toLocaleString('en-IN')}</strong></div>` : ''}
        <div class="summary-total"><span>Paid Now</span><span>₹${p.amountPaid.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
    ${p.remarks ? `<div class="remarks"><strong>Workshop Notes:</strong> ${p.remarks}</div>` : ''}
    <div class="footer">
      <div><strong>Rocket Rides Workshop &amp; Fleet Operations</strong></div>
      <div class="sign-line">Workshop Supervisor</div>
    </div>`
  );
}

export function openTransactionReceiptWindow(p: ReceiptPayload) {
  openPrintableDocument(
    `Receipt - ${p.receiptNumber}`,
    `<div class="header">
      <div>
        <div class="brand">Rocket <span>Rides</span></div>
        <div class="sub">Official Payment &amp; Ledger Receipt</div>
      </div>
      <div class="meta">
        <div><strong>Receipt #:</strong> ${p.receiptNumber}</div>
        <div><strong>Date:</strong> ${p.date}</div>
        <div style="margin-top:4px;"><span class="badge">VERIFIED</span></div>
      </div>
    </div>
    <div class="grid">
      <div class="box">
        <div class="label">Account / Rider</div>
        <div><strong>${p.riderName}</strong></div>
        <div style="color:#475569;margin-top:2px;">Phone: ${p.riderPhone || '—'}</div>
      </div>
      <div class="box">
        <div class="label">Category &amp; Reference</div>
        <div><strong>${p.planName}</strong></div>
        <div style="color:#475569;margin-top:2px;">Vehicle/Account: ${p.vehicleCode}</div>
      </div>
    </div>
    <table>
      <thead><tr><th>Particulars</th><th>Mode</th><th style="text-align:right;">Amount</th></tr></thead>
      <tbody>
        <tr>
          <td>${p.planName}${p.remarks ? ` — ${p.remarks}` : ''}</td>
          <td style="text-transform:uppercase;font-weight:700;">${p.paymentMode}</td>
          <td style="text-align:right;font-weight:800;">₹${p.amountPaid.toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>
    <div class="summary-row">
      <div class="summary-box">
        <div class="summary-total"><span>Net Amount</span><span>₹${p.amountPaid.toLocaleString('en-IN')}</span></div>
      </div>
    </div>
    <div class="footer">
      <div><strong>Rocket Rides Finance Ledger</strong></div>
      <div class="sign-line">Authorized Signatory</div>
    </div>`
  );
}

export function openInvoiceByType(p: ReceiptPayload) {
  if (p.templateType === 'service_parts') {
    openServiceInvoiceWindow(p);
  } else if (p.templateType === 'transaction') {
    openTransactionReceiptWindow(p);
  } else {
    openRentInvoiceWindow(p);
  }
}

export function openNocCertificateWindow(data: {
  nocNumber: string;
  riderName: string;
  riderPhone: string;
  issuedDate: string;
  notes: string;
}) {
  openPrintableDocument(
    `NOC - ${data.nocNumber}`,
    `<div class="header">
      <div>
        <div class="brand">Rocket <span>Rides</span></div>
        <div class="sub">Official No Objection Certificate (NOC)</div>
      </div>
      <div class="meta">
        <div><strong>NOC #:</strong> ${data.nocNumber}</div>
        <div><strong>Issued:</strong> ${data.issuedDate}</div>
        <div style="margin-top:4px;"><span class="badge">CLEARED &amp; APPROVED</span></div>
      </div>
    </div>
    <p style="font-size:14px;line-height:1.8;margin-bottom:20px;">
      This is to formally certify that <strong>${data.riderName}</strong> (Mobile: <strong>${data.riderPhone}</strong>) has settled all outstanding rental dues, service charges, spare parts bills, and vehicle handover obligations with <strong>Rocket Rides</strong>.
    </p>
    <div class="box" style="margin-bottom:24px;">
      <div class="label">Clearance &amp; Handover Remarks</div>
      <div>${data.notes}</div>
    </div>
    <div class="footer">
      <div>
        <div><strong>Rocket Rides Fleet Compliance</strong></div>
        <div>Issued on ${data.issuedDate}</div>
      </div>
      <div class="sign-line">Authorized Signatory</div>
    </div>`
  );
}
