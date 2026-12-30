'use client';

import React, { useEffect, useState } from 'react';
import { Wrench, DollarSign, Calendar, Search, Check, MapPin, Upload, X, CheckCircle, Receipt } from 'lucide-react';
import AppShell from '@/components/AppShell';
import ReceiptModal from '@/components/ReceiptModal';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';
import type { ReceiptPayload } from '@/lib/invoices';
import type { Vehicle, Rider, SparePart, ServiceCatalogItem, RentalContract, Stand, RentalPlan, ServiceTicket, StaffMember, PlatformSettings } from '@/types/fleet';

interface WeeklySheetRow {
  id: number;
  registration_code: string;
  model_name: string;
  rider_name: string;
  total_paid: number;
  weeks: { index: number; paid: boolean; amount: number }[];
}

interface WeeklySheetResponse {
  month: string;
  weeks: { index: number; label: string }[];
  vehicles: WeeklySheetRow[];
}

export default function OperationsWorkspace({
  lockedHubId,
  hubTitle,
  hubCity,
}: {
  lockedHubId?: string;
  hubTitle?: string;
  hubCity?: string;
}) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'service' | 'service_records' | 'rent' | 'bookings'>('service');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [riders, setRiders] = useState<Rider[]>([]);
  const [parts, setParts] = useState<SparePart[]>([]);
  const [catalog, setCatalog] = useState<ServiceCatalogItem[]>([]);
  const [rentals, setRentals] = useState<RentalContract[]>([]);
  const [serviceTickets, setServiceTickets] = useState<ServiceTicket[]>([]);
  const [stands, setStands] = useState<Stand[]>([]);
  const [plans, setPlans] = useState<RentalPlan[]>([]);

  // Hub / Stand filter (auto-scoped if lockedHubId or staff user has assigned stands)
  const [selectedHubId, setSelectedHubId] = useState<string>(lockedHubId || 'all');
  const [opError, setOpError] = useState('');

  // 70% / 30% Dynamic Search Focus & Dropdowns
  const [focusBox, setFocusBox] = useState<'vehicle' | 'rider'>('vehicle');
  const [vehicleQuery, setVehicleQuery] = useState('');
  const [riderQuery, setRiderQuery] = useState('');
  const [riderPhoneQuery, setRiderPhoneQuery] = useState('');
  const [vehicleDropdownOpen, setVehicleDropdownOpen] = useState(false);
  const [riderDropdownOpen, setRiderDropdownOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [selectedRider, setSelectedRider] = useState<Rider | null>(null);

  // Service Billing Form
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<number[]>([]);
  const [selectedPartIds, setSelectedPartIds] = useState<number[]>([]);
  const [partQuantities, setPartQuantities] = useState<Record<number, number>>({});
  const [partSearch, setPartSearch] = useState('');
  const [showQuickAddPart, setShowQuickAddPart] = useState(false);
  const [quickPart, setQuickPart] = useState({ name: '', hsn_code: '', gst_percent: '18', unit_price: '', stock_qty: '10', image_url: '' });
  const [waivedLabor, setWaivedLabor] = useState(false);
  const [billedTo, setBilledTo] = useState<'company' | 'rider'>('company');
  const [paymentMode, setPaymentMode] = useState('upi');
  const [notes, setNotes] = useState('');
  const [serviceImage, setServiceImage] = useState('');
  const [serviceBillingStatus, setServiceBillingStatus] = useState<'completed' | 'in_progress' | 'parts_only'>('completed');
  const [selectedTechId, setSelectedTechId] = useState('');
  const [technicians, setTechnicians] = useState<StaffMember[]>([]);
  const [autoAssignTech, setAutoAssignTech] = useState(false);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings | null>(null);
  const [savingBill, setSavingBill] = useState(false);
  const [billSuccess, setBillSuccess] = useState('');
  const [recordSearch, setRecordSearch] = useState('');

  // Rent & Weekly Sheet State (Default: Weekly Payment Sheet)
  const [rentSubTab, setRentSubTab] = useState<'weekly_sheet' | 'active_list'>('weekly_sheet');
  const [sheetMonth, setSheetMonth] = useState('2026-12');
  const [sheetData, setSheetData] = useState<WeeklySheetResponse>({ month: '', weeks: [], vehicles: [] });
  const [sheetSearch, setSheetSearch] = useState('');
  const [sheetSort, setSheetSort] = useState<{ key: 'vehicle' | 'total' | 'week'; dir: 'asc' | 'desc'; weekIdx: number }>({
    key: 'vehicle',
    dir: 'asc',
    weekIdx: 0,
  });

  // Record Rent Payment Modal
  const [payModalRental, setPayModalRental] = useState<RentalContract | null>(null);
  const [payForm, setPayForm] = useState({ amount: '', payment_mode: 'upi', notes: 'Weekly rent payment' });
  const [receiptData, setReceiptData] = useState<ReceiptPayload | null>(null);

  // Offline Pre-Booking Form
  const [preBookForm, setPreBookForm] = useState({
    rider: '',
    plan: '',
    stand: '',
    vehicle: '',
    start_date: '',
    paid_now: '',
    payment_mode: 'cash',
  });
  const [bookingMsg, setBookingMsg] = useState('');
  const [preBookRiderSearch, setPreBookRiderSearch] = useState('');
  const [preBookRiderOpen, setPreBookRiderOpen] = useState(false);
  const [preBookVehicleSearch, setPreBookVehicleSearch] = useState('');
  const [preBookVehicleOpen, setPreBookVehicleOpen] = useState(false);
  const [bookingSubTab, setBookingSubTab] = useState<'assign' | 'return'>('assign');
  const [bookingMode, setBookingMode] = useState<'direct' | 'pre_booking'>('direct');
  const [returnSearch, setReturnSearch] = useState('');
  const [returnModalRental, setReturnModalRental] = useState<RentalContract | null>(null);
  const [returnForm, setReturnForm] = useState({ return_date: '', deduction_amount: '0', notes: 'Vehicle returned in good condition' });
  const [returningEv, setReturningEv] = useState(false);

  const loadAll = async () => {
    try {
      const [v, r, p, c, ren, std, pl, st, staff, platSettings] = await Promise.all([
        apiFetch<Vehicle[]>('/vehicles/'),
        apiFetch<Rider[]>('/riders/'),
        apiFetch<SparePart[]>('/parts/'),
        apiFetch<ServiceCatalogItem[]>('/service-catalog/'),
        apiFetch<RentalContract[]>('/rentals/'),
        apiFetch<Stand[]>('/stands/'),
        apiFetch<RentalPlan[]>('/plans/'),
        apiFetch<ServiceTicket[]>('/services/'),
        apiFetch<StaffMember[]>('/staff/').catch(() => []),
        apiFetch<PlatformSettings>('/settings/').catch(() => null),
      ]);
      setVehicles(v);
      setRiders(r);
      setParts(p);
      setCatalog(c);
      setRentals(ren);
      setStands(std);
      setPlans(pl);
      setServiceTickets(st);
      setTechnicians(staff.filter((s) => s.role === 'technician' && s.is_active));
      if (platSettings) {
        setPlatformSettings(platSettings);
        setAutoAssignTech(Boolean(platSettings.auto_assign_service_technician));
      }
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to load operations data');
    }
  };

  useEffect(() => {
    setSheetMonth(new Date().toISOString().slice(0, 7));
    if (lockedHubId) {
      setSelectedHubId(lockedHubId);
      setPreBookForm((prev) => ({ ...prev, stand: lockedHubId }));
    } else if (user?.stands && user.stands.length === 1) {
      setSelectedHubId(String(user.stands[0].id));
    }
    loadAll();
  }, [user, lockedHubId]);

  useEffect(() => {
    if (activeTab === 'rent' && rentSubTab === 'weekly_sheet') {
      apiFetch<WeeklySheetResponse>(`/rentals/weekly-ledger/?month=${sheetMonth}`)
        .then(setSheetData)
        .catch(() => setSheetData({ month: sheetMonth, weeks: [], vehicles: [] }));
    }
  }, [activeTab, rentSubTab, sheetMonth]);

  const hubVehicles = selectedHubId === 'all' ? vehicles : vehicles.filter((v) => String(v.stand) === selectedHubId);
  const hubRentals = selectedHubId === 'all' ? rentals : rentals.filter((r) => String(r.stand) === selectedHubId);

  const availableBookingVehicles = hubVehicles.filter(
    (v) => v.status === 'available' && (!preBookForm.stand || String(v.stand) === preBookForm.stand),
  );

  useEffect(() => {
    if (availableBookingVehicles.length > 0) {
      setBookingMode('direct');
    } else {
      setBookingMode('pre_booking');
      setPreBookForm((prev) => (prev.vehicle ? { ...prev, vehicle: '' } : prev));
      setPreBookVehicleSearch('');
    }
  }, [vehicles.length, selectedHubId, preBookForm.stand]);

  const gstMode = platformSettings?.gst_mode || 'exclude';
  const laborTotal = waivedLabor
    ? 0
    : catalog.filter((c) => selectedCatalogIds.includes(c.id)).reduce((s, c) => s + Number(c.base_price), 0);
  const selectedPartsList = parts.filter((p) => selectedPartIds.includes(p.id));
  const partsBaseTotal = selectedPartsList.reduce(
    (s, p) => s + Number(p.unit_price) * (partQuantities[p.id] || 1),
    0,
  );
  const partsGstTotal =
    gstMode === 'include'
      ? 0
      : Number(
          selectedPartsList
            .reduce(
              (s, p) =>
                s +
                Number(p.unit_price) *
                  (partQuantities[p.id] || 1) *
                  (Number(p.gst_percent ?? 18) / 100),
              0,
            )
            .toFixed(2),
        );
  const partsTotal = Number((partsBaseTotal + partsGstTotal).toFixed(2));
  const grandTotal = Number((laborTotal + partsTotal).toFixed(2));

  const handleQuickPartImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setQuickPart((prev) => ({ ...prev, image_url: String(reader.result || '') }));
    reader.readAsDataURL(file);
  };

  const handleQuickAddPart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPart.name.trim() || !quickPart.unit_price) return;
    try {
      const created = await apiFetch<SparePart>('/parts/', {
        method: 'POST',
        body: JSON.stringify({
          name: quickPart.name.trim(),
          hsn_code: quickPart.hsn_code.trim(),
          gst_percent: Number(quickPart.gst_percent || 18),
          image_url: quickPart.image_url,
          category: 'General & Consumables',
          unit_price: Number(quickPart.unit_price),
          stock_qty: Number(quickPart.stock_qty || 10),
        }),
      });
      setParts((prev) => [...prev, created]);
      setSelectedPartIds((prev) => [...prev, created.id]);
      setPartQuantities((prev) => ({ ...prev, [created.id]: 1 }));
      setQuickPart({ name: '', hsn_code: '', gst_percent: '18', unit_price: '', stock_qty: '10', image_url: '' });
      setShowQuickAddPart(false);
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to add spare part');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setServiceImage(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSaveServiceBill = async (e: React.FormEvent) => {
    e.preventDefault();
    setBillSuccess('');
    setOpError('');
    const isPartsOnly = serviceBillingStatus === 'parts_only';
    const isPurePartsSale = isPartsOnly && laborTotal === 0;

    if (isPartsOnly && partsTotal <= 0) {
      setOpError('Select at least one spare part to bill for parts.');
      return;
    }

    let resolvedVehicle = selectedVehicle;
    let extraWalkInNote = '';
    if (isPurePartsSale) {
      // Any registered rider OR walk-in customer with name & mobile number can buy parts
      if (!selectedRider && (!riderQuery.trim() || !riderPhoneQuery.trim())) {
        setOpError('Enter customer name and mobile number (or select a rider) to bill for parts.');
        return;
      }
      if (selectedRider && !resolvedVehicle) {
        const activeAssigned = rentals.find((r) => r.rider === selectedRider.id && r.status === 'active' && r.vehicle);
        if (activeAssigned?.vehicle) {
          resolvedVehicle = vehicles.find((v) => v.id === activeAssigned.vehicle) || null;
        }
      }
      if (!selectedRider) {
        extraWalkInNote = `Customer: ${riderQuery.trim()} (${riderPhoneQuery.trim()})`;
      }
    } else {
      if (!resolvedVehicle) {
        setOpError('Vehicle ID is required to create a service bill.');
        return;
      }
      if (selectedRider && !rentals.some((r) => r.vehicle === resolvedVehicle!.id && r.rider === selectedRider.id)) {
        setOpError('Selected rider must be a current or past rider of this vehicle.');
        return;
      }
      if (billedTo === 'rider' && !selectedRider) {
        setOpError('Select a current or past rider of this vehicle when billing to rider.');
        return;
      }
    }

    setSavingBill(true);
    const finalStatus = isPurePartsSale ? 'completed' : serviceBillingStatus;
    const paymentStatusVal = isPartsOnly
      ? laborTotal > 0
        ? 'partial'
        : 'paid'
      : serviceBillingStatus === 'in_progress'
        ? 'pending'
        : billedTo === 'company'
          ? 'paid'
          : 'pending';
    const selectedServiceNames = catalog.filter((c) => selectedCatalogIds.includes(c.id)).map((c) => c.name).join(', ');
    const selectedPartsSummary = parts
      .filter((p) => selectedPartIds.includes(p.id))
      .map((p) => `${p.name}${(partQuantities[p.id] || 1) > 1 ? ` x${partQuantities[p.id]}` : ''}`)
      .join(', ');
    const partItemsPayload = selectedPartIds.map((id) => ({ id, qty: partQuantities[id] || 1 }));
    try {
      const savedTicket = await apiFetch<ServiceTicket>('/services/', {
        method: 'POST',
        body: JSON.stringify({
          vehicle: resolvedVehicle?.id || null,
          manual_vehicle_code: resolvedVehicle ? '' : vehicleQuery,
          rider: selectedRider?.id || null,
          assigned_technician: selectedTechId ? Number(selectedTechId) : null,
          service_type: selectedServiceNames || (isPurePartsSale ? 'Spare Parts Purchase' : 'General Service'),
          parts_summary: selectedPartsSummary,
          part_items: partItemsPayload,
          parts_cost: partsTotal,
          parts_paid_amount: isPartsOnly ? partsTotal : 0,
          labor_cost: laborTotal,
          waived_labor: waivedLabor,
          total_amount: grandTotal,
          billed_to: billedTo,
          payment_status: paymentStatusVal,
          payment_mode: paymentMode,
          notes: [extraWalkInNote, notes].filter(Boolean).join(' • '),
          image_url: serviceImage,
          status: finalStatus,
        }),
      });
      setReceiptData({
        receiptNumber: `SVC-${savedTicket.id}`,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        riderName: selectedRider?.full_name || riderQuery.trim() || 'Company Expense',
        riderPhone: selectedRider?.phone || riderPhoneQuery.trim() || '',
        vehicleCode: resolvedVehicle?.registration_code || vehicleQuery || 'Parts Counter',
        planName: savedTicket.service_type,
        amountPaid: isPartsOnly ? partsTotal : grandTotal,
        paymentMode: paymentMode,
        remarks: selectedPartsSummary || notes || `Billed to: ${billedTo}`,
      });
      setBillSuccess(
        isPurePartsSale
          ? 'Direct spare parts purchase recorded & paid.'
          : isPartsOnly
            ? 'Parts-only payment saved. Combine with labor when work completes.'
            : 'Service ticket & invoice saved.',
      );
      setSelectedCatalogIds([]);
      setSelectedPartIds([]);
      setPartQuantities({});
      setNotes('');
      setServiceImage('');
      setSelectedTechId('');
      setServiceBillingStatus('completed');
      loadAll();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to save service bill');
    } finally {
      setSavingBill(false);
    }
  };

  const handleAssignTech = async (ticketId: number, techId: string) => {
    await apiFetch(`/services/${ticketId}/assign_technician/`, {
      method: 'POST',
      body: JSON.stringify({ technician_id: techId ? Number(techId) : null }),
    }).catch(() => null);
    loadAll();
  };

  const handleMarkServiceFixed = async (ticketId: number) => {
    await apiFetch(`/services/${ticketId}/mark_fixed/`, {
      method: 'POST',
      body: JSON.stringify({}),
    }).catch(() => null);
    loadAll();
  };

  const handleCombineServiceBill = async (t: ServiceTicket) => {
    await apiFetch(`/services/${t.id}/combine_and_complete/`, {
      method: 'POST',
      body: JSON.stringify({ payment_mode: t.payment_mode || 'cash' }),
    }).catch(() => null);
    loadAll();
  };

  const handleMarkServicePaid = async (t: ServiceTicket) => {
    await apiFetch(`/services/${t.id}/mark_paid/`, {
      method: 'POST',
      body: JSON.stringify({ payment_mode: t.payment_mode || 'cash' }),
    }).catch(() => null);
    loadAll();
  };

  const handleCancelBooking = async (id: number) => {
    await apiFetch(`/rentals/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'cancelled' }),
    }).catch(() => null);
    loadAll();
  };

  const handleReturnVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnModalRental) return;
    setReturningEv(true);
    setOpError('');
    try {
      const res = await apiFetch<{ contract: RentalContract; unused_refund: number; deduction: number }>(
        `/rentals/${returnModalRental.id}/return_vehicle/`,
        {
          method: 'POST',
          body: JSON.stringify({
            return_date: returnForm.return_date ? new Date(returnForm.return_date).toISOString() : new Date().toISOString(),
            deduction_amount: Number(returnForm.deduction_amount || 0),
            notes: returnForm.notes,
          }),
        },
      );
      setReturnModalRental(null);
      setBookingMsg(
        res.unused_refund > 0
          ? `Vehicle returned. Early-return refund of ₹${res.unused_refund.toLocaleString('en-IN')} credited to rider wallet.`
          : 'Vehicle returned and marked available.',
      );
      loadAll();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to return vehicle');
    } finally {
      setReturningEv(false);
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payModalRental) return;
    const paidAmount = Number(payForm.amount || payModalRental.due_amount || 0);
    const riderObj = riders.find((r) => r.id === payModalRental.rider);
    try {
      await apiFetch(`/rentals/${payModalRental.id}/mark_paid/`, {
        method: 'POST',
        body: JSON.stringify({
          amount: paidAmount,
          payment_mode: payForm.payment_mode,
          notes: payForm.notes,
        }),
      });
      setReceiptData({
        receiptNumber: `RR-${payModalRental.id}-${Date.now().toString().slice(-4)}`,
        date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        riderName: payModalRental.rider_name || riderObj?.full_name || 'Rider',
        riderPhone: riderObj?.phone || '',
        vehicleCode: payModalRental.vehicle_code || 'Unassigned',
        planName: payModalRental.plan_name || 'Standard Plan',
        amountPaid: paidAmount,
        paymentMode: payForm.payment_mode,
        remarks: payForm.notes,
      });
      setPayModalRental(null);
      loadAll();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to record payment');
    }
  };

  const selectedPlanObj = plans.find((p) => String(p.id) === preBookForm.plan) || null;
  const computeBookingBreakdown = () => {
    if (!selectedPlanObj) return null;
    const startDt = preBookForm.start_date ? new Date(preBookForm.start_date) : new Date();
    if (Number.isNaN(startDt.getTime())) return null;
    const dayMap: Record<string, number> = {
      sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6,
    };
    const collectionDayName = (platformSettings?.weekly_collection_day || 'tuesday').toLowerCase();
    const rule = platformSettings?.weekly_schedule_rule || 'fixed_day';
    const deposit = Number(selectedPlanObj.security_deposit || 0);
    const planPrice = Number(selectedPlanObj.price || 0);

    let daysCount = 7;
    let proratedRent = planPrice;
    const nextDue = new Date(startDt);

    if (selectedPlanObj.billing_cycle === 'weekly') {
      if (rule === 'fixed_day') {
        const targetWd = dayMap[collectionDayName] ?? 2;
        const diff = (targetWd - startDt.getDay() + 7) % 7;
        daysCount = diff > 0 ? diff + 1 : 7;
        nextDue.setDate(startDt.getDate() + (diff > 0 ? diff : 7));
      } else {
        daysCount = 7;
        nextDue.setDate(startDt.getDate() + 7);
      }
      proratedRent = Number(((planPrice / 7) * daysCount).toFixed(2));
    } else if (selectedPlanObj.billing_cycle === 'daily') {
      daysCount = 1;
      proratedRent = planPrice;
      nextDue.setDate(startDt.getDate() + 1);
    } else {
      daysCount = 30;
      proratedRent = planPrice;
      nextDue.setDate(startDt.getDate() + 30);
    }

    return {
      daysCount,
      deposit,
      proratedRent,
      totalPayable: Number((deposit + proratedRent).toFixed(2)),
      collectionDayLabel: collectionDayName.charAt(0).toUpperCase() + collectionDayName.slice(1),
      nextDueDateStr: nextDue.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }),
    };
  };
  const bookingBreakdown = computeBookingBreakdown();

  const handleOfflinePreBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingMsg('');
    setOpError('');
    const paidAmount = Number(preBookForm.paid_now || 0);
    try {
      const created = await apiFetch<RentalContract>('/rentals/', {
        method: 'POST',
        body: JSON.stringify({
          rider: Number(preBookForm.rider),
          plan: preBookForm.plan ? Number(preBookForm.plan) : null,
          stand: preBookForm.stand ? Number(preBookForm.stand) : (selectedHubId !== 'all' ? Number(selectedHubId) : null),
          vehicle: bookingMode === 'direct' && preBookForm.vehicle ? Number(preBookForm.vehicle) : null,
          status: bookingMode === 'direct' && preBookForm.vehicle ? 'active' : 'pre_booking',
          start_date: preBookForm.start_date ? new Date(preBookForm.start_date).toISOString() : new Date().toISOString(),
          paid_now: paidAmount,
          payment_mode: preBookForm.payment_mode,
        }),
      });
      if (paidAmount > 0) {
        const rObj = riders.find((r) => String(r.id) === preBookForm.rider);
        setReceiptData({
          receiptNumber: `BKG-${created.id}`,
          date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
          riderName: rObj?.full_name || created.rider_name || 'Rider',
          riderPhone: rObj?.phone || '',
          vehicleCode: created.vehicle_code || 'Pre-Booking',
          planName: selectedPlanObj?.name || 'Rental Plan',
          amountPaid: paidAmount,
          dueRemaining: Number(created.due_amount || 0),
          paymentMode: preBookForm.payment_mode,
          paymentStatus: created.payment_status,
          remarks: bookingBreakdown
            ? `Security ₹${bookingBreakdown.deposit} + ${bookingBreakdown.daysCount} days rent ₹${bookingBreakdown.proratedRent} (until ${bookingBreakdown.collectionDayLabel})`
            : 'Initial booking payment',
        });
      }
      setBookingMsg('Offline booking created with prorated weekly calculation.');
      setPreBookForm({ rider: '', plan: '', stand: '', vehicle: '', start_date: '', paid_now: '', payment_mode: 'cash' });
      setPreBookRiderSearch('');
      setPreBookVehicleSearch('');
      loadAll();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to create booking');
    }
  };

  const handleActivateBooking = async (rentalId: number, vehicleId: number) => {
    try {
      await apiFetch(`/rentals/${rentalId}/activate/`, {
        method: 'POST',
        body: JSON.stringify({ vehicle: vehicleId }),
      });
      loadAll();
    } catch (err) {
      setOpError(err instanceof Error ? err.message : 'Failed to activate booking');
    }
  };

  const exportCsv = () => {
    const headers = ['Vehicle', 'Rider', ...sheetData.weeks.map((w) => w.label), 'Total'];
    const lines = [
      headers.join(','),
      ...sheetData.vehicles.map((v) =>
        [`"${v.registration_code}"`, `"${v.rider_name || ''}"`, ...v.weeks.map((w) => w.amount), v.total_paid].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly-ledger-${sheetMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(sheetData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `weekly-ledger-${sheetMonth}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sortedSheetVehicles = sheetData.vehicles
    .filter((v) => !sheetSearch.trim() || v.registration_code.toLowerCase().includes(sheetSearch.toLowerCase()))
    .slice()
    .sort((a, b) => {
      const m = sheetSort.dir === 'asc' ? 1 : -1;
      if (sheetSort.key === 'vehicle') return a.registration_code.localeCompare(b.registration_code) * m;
      if (sheetSort.key === 'total') return (a.total_paid - b.total_paid) * m;
      const cellA = a.weeks.find((w) => w.index === sheetSort.weekIdx)?.paid ? 1 : 0;
      const cellB = b.weeks.find((w) => w.index === sheetSort.weekIdx)?.paid ? 1 : 0;
      return (cellB - cellA) * m;
    });

  return (
    <AppShell noPadding>
      {/* Topbar with Tabs + Hub Filter */}
      <div className="flex h-[54px] items-stretch justify-between border-b border-slate-800 bg-slate-900 pr-5">
        <div className="flex h-full items-stretch">
          {[
            { id: 'service', label: '1. Service Billing', icon: <Wrench size={15} /> },
            { id: 'service_records', label: '2. Service Records', icon: <Wrench size={15} /> },
            { id: 'rent', label: '3. Rent & Payments', icon: <DollarSign size={15} /> },
            { id: 'bookings', label: '4. Assign & Return EV', icon: <Calendar size={15} /> },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex h-full items-center gap-2 px-5 text-[13px] transition-colors ${
                  active ? 'bg-emerald-500 font-bold text-white' : 'font-medium text-slate-400 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Station / Hub Selector */}
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-emerald-400" />
          {lockedHubId ? (
            <span className="border border-emerald-500/40 bg-emerald-950/60 px-3 py-1 text-xs font-extrabold text-emerald-300">
              {hubTitle || `Hub #${lockedHubId}`}{hubCity ? ` • ${hubCity}` : ''}
            </span>
          ) : (
            <select
              value={selectedHubId}
              onChange={(e) => setSelectedHubId(e.target.value)}
              className="border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white outline-none"
            >
              <option value="all">All Hubs / Stations</option>
              {stands.map((s) => (
                <option key={s.id} value={String(s.id)}>{s.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {opError && (
        <div className="mx-6 mt-4 border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
          {opError}
        </div>
      )}

      {/* TAB 1: SERVICE BILLING */}
      {activeTab === 'service' && (
        <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-3">
          <form onSubmit={handleSaveServiceBill} className="flex flex-col gap-4 lg:col-span-2">
            {billSuccess && (
              <div className="border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                {billSuccess}
              </div>
            )}

            {/* Box 1: 70% / 30% Dynamic Vehicle & Rider Search */}
            <div className="border border-slate-200 bg-white p-5">
              <div className="flex w-full items-start gap-5">
                <div
                  onClick={() => setFocusBox('vehicle')}
                  className="relative transition-all duration-300"
                  style={{ width: focusBox === 'rider' ? 'calc(30% - 10px)' : 'calc(70% - 10px)' }}
                >
                  <label className="mb-1.5 flex min-h-6 items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-700">
                    <span>Vehicle / Driver</span>
                    {selectedVehicle && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedVehicle(null);
                          setVehicleQuery('');
                        }}
                        className="text-[10px] font-bold text-rose-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <div className="relative">
                    <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Type vehicle code (e.g. RR001) or driver name..."
                      value={vehicleQuery}
                      onFocus={() => {
                        setFocusBox('vehicle');
                        setVehicleDropdownOpen(true);
                      }}
                      onBlur={() => setTimeout(() => setVehicleDropdownOpen(false), 180)}
                      onChange={(e) => {
                        setVehicleQuery(e.target.value);
                        setVehicleDropdownOpen(true);
                        if (!e.target.value.trim()) setSelectedVehicle(null);
                      }}
                      className="w-full border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  {vehicleDropdownOpen && (
                    <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto border border-slate-200 bg-white shadow-lg">
                      {hubVehicles
                        .filter((v) => {
                          const q = vehicleQuery.trim().toLowerCase();
                          if (!q) return true;
                          const activeR = rentals.find((r) => r.vehicle === v.id && r.status === 'active');
                          return (
                            v.registration_code.toLowerCase().includes(q) ||
                            v.model_name.toLowerCase().includes(q) ||
                            (v.active_rider_name || '').toLowerCase().includes(q) ||
                            (activeR?.rider_name || '').toLowerCase().includes(q) ||
                            (activeR?.rider_phone || '').toLowerCase().includes(q)
                          );
                        })
                        .slice(0, 12)
                        .map((v) => {
                          const vRentals = rentals.filter((r) => r.vehicle === v.id);
                          const currentOrPast = vRentals.find((r) => r.status === 'active') || vRentals[0];
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setSelectedVehicle(v);
                                setVehicleQuery(v.registration_code);
                                setVehicleDropdownOpen(false);
                                if (currentOrPast) {
                                  const rObj = riders.find((rd) => rd.id === currentOrPast.rider) || null;
                                  setSelectedRider(rObj);
                                  setRiderQuery(rObj ? rObj.full_name : '');
                                  setRiderPhoneQuery(rObj ? rObj.phone : '');
                                } else {
                                  setSelectedRider(null);
                                  setRiderQuery('');
                                  setRiderPhoneQuery('');
                                }
                              }}
                              className="flex w-full items-center justify-between border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-emerald-50"
                            >
                              <div>
                                <span className="font-extrabold text-slate-900">{v.registration_code}</span>
                                <span className="ml-2 text-slate-500">{v.model_name}</span>
                                {currentOrPast?.rider_name && (
                                  <div className="text-[11px] font-semibold text-emerald-700">
                                    {currentOrPast.status === 'active' ? 'Current' : 'Past'}: {currentOrPast.rider_name} ({currentOrPast.rider_phone})
                                  </div>
                                )}
                              </div>
                              <span className="bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">{v.status}</span>
                            </button>
                          );
                        })}
                      {hubVehicles.length === 0 && (
                        <div className="p-3 text-xs text-slate-400">No vehicles available in this hub.</div>
                      )}
                    </div>
                  )}
                </div>

                <div
                  onClick={() => setFocusBox('rider')}
                  className="relative transition-all duration-300"
                  style={{ width: focusBox === 'rider' ? 'calc(70% - 10px)' : 'calc(30% - 10px)' }}
                >
                  <label className="mb-1.5 flex min-h-6 items-center justify-between text-[11px] font-bold uppercase tracking-wide text-slate-700">
                    <span>Rider Name &amp; Mobile</span>
                    {selectedRider && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRider(null);
                          setRiderQuery('');
                          setRiderPhoneQuery('');
                        }}
                        className="text-[10px] font-bold text-rose-600 hover:underline"
                      >
                        Clear
                      </button>
                    )}
                  </label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Rider name..."
                      value={riderQuery}
                      onFocus={() => {
                        setFocusBox('rider');
                        setRiderDropdownOpen(true);
                      }}
                      onBlur={() => setTimeout(() => setRiderDropdownOpen(false), 180)}
                      onChange={(e) => {
                        setRiderQuery(e.target.value);
                        setRiderDropdownOpen(true);
                        if (!e.target.value.trim() && !riderPhoneQuery.trim()) setSelectedRider(null);
                      }}
                      className="w-full border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500"
                    />
                    <input
                      type="tel"
                      placeholder="Mobile number..."
                      value={riderPhoneQuery}
                      onFocus={() => {
                        setFocusBox('rider');
                        setRiderDropdownOpen(true);
                      }}
                      onBlur={() => setTimeout(() => setRiderDropdownOpen(false), 180)}
                      onChange={(e) => {
                        const phoneVal = e.target.value;
                        setRiderPhoneQuery(phoneVal);
                        setRiderDropdownOpen(true);
                        const cleaned = phoneVal.trim();
                        if (!cleaned && !riderQuery.trim()) {
                          setSelectedRider(null);
                          return;
                        }
                        if (cleaned.length >= 6) {
                          const exactMatch = riders.find(
                            (r) =>
                              r.phone.replace(/\s+/g, '') === cleaned.replace(/\s+/g, '') &&
                              rentals.some((ren) => ren.rider === r.id && ren.vehicle),
                          );
                          if (exactMatch) {
                            setSelectedRider(exactMatch);
                            setRiderQuery(exactMatch.full_name);
                            const activeRental = rentals.find((ren) => ren.rider === exactMatch.id && ren.status === 'active' && ren.vehicle);
                            if (activeRental?.vehicle && !selectedVehicle) {
                              const vObj = vehicles.find((v) => v.id === activeRental.vehicle) || null;
                              setSelectedVehicle(vObj);
                              if (vObj) setVehicleQuery(vObj.registration_code);
                            }
                          }
                        }
                      }}
                      className="w-full border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500"
                    />
                  </div>
                  {riderDropdownOpen && (
                    <div className="absolute z-30 mt-1 max-h-56 w-full overflow-y-auto border border-slate-200 bg-white shadow-lg">
                      {(() => {
                        const eligibleRiders = riders.filter((r) => {
                          const qName = riderQuery.trim().toLowerCase();
                          const qPhone = riderPhoneQuery.trim().toLowerCase();
                          const matchesName = !qName || r.full_name.toLowerCase().includes(qName) || r.phone.toLowerCase().includes(qName);
                          const matchesPhone = !qPhone || r.phone.toLowerCase().includes(qPhone);
                          if (!matchesName || !matchesPhone) return false;
                          if (serviceBillingStatus === 'parts_only') {
                            return true;
                          }
                          if (selectedVehicle) {
                            return rentals.some((ren) => ren.rider === r.id && ren.vehicle === selectedVehicle.id);
                          }
                          return rentals.some((ren) => ren.rider === r.id && ren.vehicle);
                        });
                        if (eligibleRiders.length === 0) {
                          return (
                            <div className="p-3 text-xs text-slate-400">
                              {serviceBillingStatus === 'parts_only'
                                ? 'No matching registered rider (you can still bill using Name & Mobile above).'
                                : 'No riders with an assigned vehicle match this search.'}
                            </div>
                          );
                        }
                        return eligibleRiders.slice(0, 12).map((r) => {
                          const rRentals = rentals.filter((ren) => ren.rider === r.id && ren.vehicle);
                          const activeRental = rRentals.find((ren) => ren.status === 'active') || rRentals[0];
                          return (
                            <button
                              key={r.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setSelectedRider(r);
                                setRiderQuery(r.full_name);
                                setRiderPhoneQuery(r.phone);
                                setRiderDropdownOpen(false);
                                if (activeRental?.vehicle && !selectedVehicle) {
                                  const vObj = vehicles.find((v) => v.id === activeRental.vehicle) || null;
                                  setSelectedVehicle(vObj);
                                  if (vObj) setVehicleQuery(vObj.registration_code);
                                }
                              }}
                              className="flex w-full items-center justify-between border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-emerald-50"
                            >
                              <div>
                                <div className="font-bold text-slate-900">{r.full_name}</div>
                                <div className="text-[11px] text-slate-500">{r.phone}</div>
                              </div>
                              {activeRental?.vehicle_code && (
                                <span className={`px-2 py-0.5 text-[10px] font-bold ${
                                  activeRental.status === 'active'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {activeRental.vehicle_code} ({activeRental.status === 'active' ? 'Current' : 'Past'})
                                </span>
                              )}
                            </button>
                          );
                        });
                      })()}
                    </div>
                  )}
                </div>
              </div>

              {selectedVehicle && (
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-[11px]">
                  <span className="font-bold text-slate-500">Current / Past Riders for {selectedVehicle.registration_code}:</span>
                  {rentals
                    .filter((r) => r.vehicle === selectedVehicle.id)
                    .map((r) => {
                      const rObj = riders.find((rd) => rd.id === r.rider);
                      if (!rObj) return null;
                      const isPicked = selectedRider?.id === rObj.id;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => {
                            setSelectedRider(rObj);
                            setRiderQuery(rObj.full_name);
                            setRiderPhoneQuery(rObj.phone);
                          }}
                          className={`border px-2 py-0.5 font-semibold ${
                            isPicked
                              ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                              : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {rObj.full_name} ({rObj.phone}) • {r.status === 'active' ? 'Current' : 'Past'}
                        </button>
                      );
                    })}
                  {rentals.filter((r) => r.vehicle === selectedVehicle.id).length === 0 && (
                    <span className="text-slate-400">No current or past riders on this vehicle.</span>
                  )}
                </div>
              )}
            </div>

            {/* Box 2: Workshop Services, Spare Parts & Photo */}
            <div className="border border-slate-200 bg-white p-5">
              <div className="mb-3 flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
                  Workshop Services (Catalog & Pricing)
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input type="checkbox" checked={waivedLabor} onChange={(e) => setWaivedLabor(e.target.checked)} className="accent-emerald-500" />
                  Waive Labor Charges
                </label>
              </div>
              {catalog.length === 0 ? (
                <div className="border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                  No services in catalog. Add them in Fleet &gt; Service Catalog.
                </div>
              ) : (
                <div className="mb-4 grid grid-cols-2 gap-2">
                  {catalog.map((c) => {
                    const checked = selectedCatalogIds.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() =>
                          setSelectedCatalogIds((prev) => (checked ? prev.filter((id) => id !== c.id) : [...prev, c.id]))
                        }
                        className={`flex items-center justify-between border px-3 py-2 text-left text-xs font-semibold ${
                          checked ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span>{c.name}</span>
                        <span>₹{Number(c.base_price).toLocaleString('en-IN')}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-bold uppercase tracking-wide text-slate-700">
                  Spare Parts Replaced
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search parts..."
                    value={partSearch}
                    onChange={(e) => setPartSearch(e.target.value)}
                    className="w-44 border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowQuickAddPart((p) => !p)}
                    className="border border-emerald-500 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100"
                  >
                    + Add New Product
                  </button>
                </div>
              </div>

              {showQuickAddPart && (
                <div className="mb-3 grid grid-cols-1 gap-2 border border-emerald-200 bg-emerald-50/50 p-3 sm:grid-cols-4">
                  <input
                    placeholder="Part Name *"
                    value={quickPart.name}
                    onChange={(e) => setQuickPart({ ...quickPart, name: e.target.value })}
                    className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    placeholder="HSN Code"
                    value={quickPart.hsn_code}
                    onChange={(e) => setQuickPart({ ...quickPart, hsn_code: e.target.value })}
                    className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <select
                    value={quickPart.gst_percent}
                    onChange={(e) => setQuickPart({ ...quickPart, gst_percent: e.target.value })}
                    className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="0">GST 0%</option>
                    <option value="5">GST 5%</option>
                    <option value="12">GST 12%</option>
                    <option value="18">GST 18%</option>
                    <option value="28">GST 28%</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Price (₹)"
                    value={quickPart.unit_price}
                    onChange={(e) => setQuickPart({ ...quickPart, unit_price: e.target.value })}
                    className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Stock Qty"
                    value={quickPart.stock_qty}
                    onChange={(e) => setQuickPart({ ...quickPart, stock_qty: e.target.value })}
                    className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <label className="flex cursor-pointer items-center justify-center gap-1 border border-dashed border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600">
                    <Upload size={12} />
                    <span>{quickPart.image_url ? 'Photo OK' : 'Part Image'}</span>
                    <input type="file" accept="image/*" onChange={handleQuickPartImage} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={handleQuickAddPart}
                    className="bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 sm:col-span-2"
                  >
                    Add &amp; Select
                  </button>
                </div>
              )}

              {parts.length === 0 ? (
                <div className="border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                  No spare parts in catalog. Click + Add New Product above.
                </div>
              ) : (
                <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {parts
                    .filter((p) => !partSearch.trim() || p.name.toLowerCase().includes(partSearch.toLowerCase()))
                    .map((p) => {
                      const checked = selectedPartIds.includes(p.id);
                      const qty = partQuantities[p.id] || 1;
                      return (
                        <div
                          key={p.id}
                          className={`flex items-center justify-between border px-3 py-2 text-xs font-semibold ${
                            checked ? 'border-emerald-500 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-700'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPartIds((prev) => (checked ? prev.filter((id) => id !== p.id) : [...prev, p.id]));
                              if (!checked && !partQuantities[p.id]) {
                                setPartQuantities((prev) => ({ ...prev, [p.id]: 1 }));
                              }
                            }}
                            className="flex flex-1 items-center justify-between pr-2 text-left"
                          >
                            <span>
                              {p.name} <span className="text-[10px] text-slate-400">({p.stock_qty} in stock)</span>
                            </span>
                            <span>₹{Number(p.unit_price).toLocaleString('en-IN')}</span>
                          </button>
                          {checked && (
                            <input
                              type="number"
                              min={1}
                              max={Math.max(1, p.stock_qty)}
                              value={qty}
                              onChange={(e) => setPartQuantities((prev) => ({ ...prev, [p.id]: Math.max(1, Number(e.target.value) || 1) }))}
                              className="w-12 border border-emerald-400 bg-white px-1.5 py-0.5 text-center text-xs font-bold text-slate-900"
                              title="Quantity"
                            />
                          )}
                        </div>
                      );
                    })}
                </div>
              )}

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-700">
                    Work Details / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional work description..."
                    className="w-full border border-slate-300 p-2.5 text-sm text-slate-900 outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-700">
                    Service / Damage Photo
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 border border-dashed border-slate-300 bg-slate-50 p-3 text-xs font-semibold text-slate-600 hover:border-emerald-500">
                    <Upload size={14} />
                    <span>{serviceImage ? 'Photo Attached (Click to Replace)' : 'Upload Service Photo'}</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                  {serviceImage && (
                    <img src={serviceImage} alt="Service preview" className="mt-2 h-16 w-24 border border-slate-200 object-cover" />
                  )}
                </div>
              </div>
            </div>

            {/* Box 3: Billed To, Payment Mode, Service Status & Technician */}
            <div className="border border-slate-200 bg-white p-5">
              <div className="mb-4">
                <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-700">
                  Service Status / Billing Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'completed', label: 'Completed' },
                    { id: 'in_progress', label: 'In Progress' },
                    { id: 'parts_only', label: 'Parts Only' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setServiceBillingStatus(mode.id as 'completed' | 'in_progress' | 'parts_only')}
                      className={`border py-2 text-xs font-bold ${
                        serviceBillingStatus === mode.id
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
                {serviceBillingStatus === 'parts_only' && (partsTotal === 0 || laborTotal > 0) && (
                  <div className="mt-1.5 text-[11px] font-semibold text-amber-700">
                    {partsTotal === 0
                      ? 'Select spare parts above to bill for parts.'
                      : `Parts cost (₹${partsTotal.toLocaleString('en-IN')}) will be collected now; combine with ₹${laborTotal.toLocaleString('en-IN')} labor later into the final total bill.`}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-700">Billed To</label>
                  <select
                    value={billedTo}
                    onChange={(e) => setBilledTo(e.target.value as 'company' | 'rider')}
                    className="w-full border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
                  >
                    <option value="company">Company Expense</option>
                    <option value="rider">Bill to Rider</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-700">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
                  >
                    <option value="upi">Payment Gateway (UPI / Card / Online)</option>
                    <option value="wallet">Rider Wallet</option>
                    <option value="wallet">Wallet Deduction</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wide text-slate-700">
                    Technician {autoAssignTech ? '(Auto ON)' : '(Manual)'}
                  </label>
                  <select
                    value={selectedTechId}
                    onChange={(e) => setSelectedTechId(e.target.value)}
                    className="w-full border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-900"
                  >
                    <option value="">{autoAssignTech ? 'Auto-Assign Free Tech' : 'Select Technician...'}</option>
                    {technicians.map((tech) => (
                      <option key={tech.id} value={tech.id}>
                        @{tech.username}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={savingBill}
                className="mt-4 flex w-full items-center justify-center gap-2 bg-emerald-500 py-2.5 text-sm font-bold text-white hover:bg-emerald-600"
              >
                <Check size={16} />
                <span>
                  {savingBill
                    ? 'Saving...'
                    : serviceBillingStatus === 'parts_only'
                      ? 'Save & Collect Parts Payment'
                      : 'Save Service Bill'}
                </span>
              </button>
            </div>
          </form>

          {/* Right: Live Billing Calculation */}
          <div className="lg:col-span-1">
            <div className="sticky top-5 border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-5 shadow-xs">
              <h3 className="mb-4 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                Live Billing Calculation
              </h3>

              <div className="mb-4 border border-emerald-100 bg-white p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold text-emerald-600">
                      {selectedVehicle ? selectedVehicle.registration_code : vehicleQuery || 'No Vehicle'}
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-slate-900">
                      {selectedRider?.full_name || 'No Rider Linked'}
                    </div>
                    <div className="text-[11px] text-slate-500">{selectedRider?.phone || 'No mobile number'}</div>
                  </div>
                  <span className={`px-2 py-0.5 text-[10px] font-bold ${billedTo === 'rider' ? 'bg-amber-300 text-slate-900' : 'bg-emerald-400 text-slate-900'}`}>
                    {billedTo === 'rider' ? 'RIDER BILLED' : 'COMPANY EXP.'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Service / Labor</span>
                  <span className="font-bold tabular-nums text-slate-900">₹{laborTotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Spare Parts ({gstMode === 'include' ? 'GST Incl.' : 'Base'})</span>
                  <span className="font-bold tabular-nums text-slate-900">₹{partsBaseTotal.toLocaleString('en-IN')}</span>
                </div>
                {gstMode === 'exclude' && partsGstTotal > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Parts GST (Added)</span>
                    <span className="font-bold tabular-nums text-slate-900">₹{partsGstTotal.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {serviceBillingStatus === 'parts_only' && (
                  <>
                    <div className="flex justify-between border-t border-emerald-100 pt-2 font-bold text-amber-700">
                      <span>Parts Paid Now</span>
                      <span className="tabular-nums">₹{partsTotal.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Remaining Labor (Combine Later)</span>
                      <span className="font-bold tabular-nums text-slate-900">₹{laborTotal.toLocaleString('en-IN')}</span>
                    </div>
                  </>
                )}
                <div className="mt-2 flex justify-between border-t border-emerald-200 pt-2 text-sm font-extrabold text-slate-900">
                  <span>Total Bill</span>
                  <span className="tabular-nums text-emerald-600">₹{grandTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALL SERVICE RECORDS */}
      {activeTab === 'service_records' && (
        <div className="p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="relative w-72">
              <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search vehicle, rider, service, parts..."
                value={recordSearch}
                onChange={(e) => setRecordSearch(e.target.value)}
                className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
              />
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
                  <th className="px-4 py-3 font-bold">Total / Payment</th>
                  <th className="px-4 py-3 font-bold">Status</th>
                  <th className="px-4 py-3 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {serviceTickets
                  .filter((t) => {
                    if (!recordSearch.trim()) return true;
                    const q = recordSearch.toLowerCase();
                    return (
                      t.vehicle_code.toLowerCase().includes(q) ||
                      (t.rider_name || '').toLowerCase().includes(q) ||
                      t.service_type.toLowerCase().includes(q) ||
                      (t.parts_summary || '').toLowerCase().includes(q)
                    );
                  })
                  .map((t) => (
                  <tr key={t.id} className="border-b border-slate-100">
                    <td className="px-4 py-2">
                      {t.image_url ? (
                        <img src={t.image_url} alt={t.vehicle_code} className="h-9 w-12 border border-slate-200 object-cover" />
                      ) : (
                        <div className="flex h-9 w-12 items-center justify-center bg-slate-100 text-slate-400"><Wrench size={13} /></div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-900">{t.vehicle_code}</div>
                      <div className="text-[11px] text-slate-500">{t.rider_name || 'Company'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-slate-900">{t.service_type}</div>
                      <div className="text-[11px] text-slate-500">{t.parts_summary || '—'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={t.assigned_technician || ''}
                        onChange={(e) => handleAssignTech(t.id, e.target.value)}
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
                      <div className="font-bold text-emerald-600">₹{Number(t.total_amount).toLocaleString('en-IN')}</div>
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
                            onClick={() => handleCombineServiceBill(t)}
                            className="bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                          >
                            Combine &amp; Finalize
                          </button>
                        )}
                        {t.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => handleMarkServiceFixed(t.id)}
                            className="inline-flex items-center gap-1 border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700"
                          >
                            <CheckCircle size={12} /> Mark Fixed
                          </button>
                        )}
                        {t.payment_status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => handleMarkServicePaid(t)}
                            className="inline-flex items-center gap-1 bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white"
                          >
                            <Check size={12} /> Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {serviceTickets.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400">No service records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: RENT & PAYMENTS (DEFAULT WEEKLY SHEET) */}
      {activeTab === 'rent' && (
        <div>
          <div className="flex items-center gap-2 border-b border-slate-200 px-5">
            <button
              type="button"
              onClick={() => setRentSubTab('active_list')}
              className={`border-b-3 px-5 py-3 text-sm font-bold ${
                rentSubTab === 'active_list' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-slate-500'
              }`}
            >
              Active Rentals & Payments
            </button>
            <button
              type="button"
              onClick={() => setRentSubTab('weekly_sheet')}
              className={`border-b-3 px-5 py-3 text-sm font-bold ${
                rentSubTab === 'weekly_sheet' ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-slate-500'
              }`}
            >
              Weekly Payment Sheet
            </button>
          </div>

          {rentSubTab === 'weekly_sheet' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={exportCsv} className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    Export CSV
                  </button>
                  <button type="button" onClick={exportJson} className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    Export JSON
                  </button>
                  <button type="button" onClick={() => window.print()} className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                    Print / PDF
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const [y, m] = sheetMonth.split('-').map(Number);
                      const d = new Date(y, m - 1, 1);
                      d.setDate(d.getDate() - 7);
                      setSheetMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
                    }}
                    className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    ‹ Prev Week
                  </button>
                  <input
                    type="month"
                    value={sheetMonth}
                    onChange={(e) => e.target.value && setSheetMonth(e.target.value)}
                    className="border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const [y, m] = sheetMonth.split('-').map(Number);
                      const d = new Date(y, m - 1, 28);
                      d.setDate(d.getDate() + 7);
                      setSheetMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
                    }}
                    className="border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    Next Week ›
                  </button>
                  <div className="relative w-48">
                    <Search size={13} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search EV..."
                      value={sheetSearch}
                      onChange={(e) => setSheetSearch(e.target.value)}
                      className="w-full border border-slate-300 bg-white py-1.5 pr-3 pl-8 text-xs text-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="border-r border-slate-200 px-4 py-3 font-bold">
                        <button
                          type="button"
                          onClick={() => setSheetSort((p) => ({ key: 'vehicle', dir: p.key === 'vehicle' && p.dir === 'asc' ? 'desc' : 'asc', weekIdx: 0 }))}
                          className="inline-flex items-center gap-1 font-bold"
                        >
                          <span>Vehicle</span>
                          <span>{sheetSort.key === 'vehicle' ? (sheetSort.dir === 'asc' ? '↑' : '↓') : '↕'}</span>
                        </button>
                      </th>
                      {sheetData.weeks.map((w) => (
                        <th key={w.index} className="border-r border-slate-100 px-3 py-3 text-center font-bold">
                          <button
                            type="button"
                            onClick={() =>
                              setSheetSort((p) => ({
                                key: 'week',
                                weekIdx: w.index,
                                dir: p.key === 'week' && p.weekIdx === w.index && p.dir === 'asc' ? 'desc' : 'asc',
                              }))
                            }
                            className="inline-flex items-center gap-1 font-bold"
                          >
                            <span>{w.label}</span>
                            <span>{sheetSort.key === 'week' && sheetSort.weekIdx === w.index ? (sheetSort.dir === 'asc' ? '↑' : '↓') : '↕'}</span>
                          </button>
                        </th>
                      ))}
                      <th className="border-l border-slate-200 px-4 py-3 text-right font-bold">
                        <button
                          type="button"
                          onClick={() => setSheetSort((p) => ({ key: 'total', dir: p.key === 'total' && p.dir === 'asc' ? 'desc' : 'asc', weekIdx: 0 }))}
                          className="inline-flex items-center gap-1 font-bold"
                        >
                          <span>Total</span>
                          <span>{sheetSort.key === 'total' ? (sheetSort.dir === 'asc' ? '↑' : '↓') : '↕'}</span>
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedSheetVehicles.map((v) => (
                      <tr key={v.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="border-r border-slate-200 px-4 py-2.5 font-bold text-slate-900">
                          <div>{v.registration_code}</div>
                          {v.rider_name && <div className="text-[10.5px] font-medium text-slate-500">{v.rider_name}</div>}
                        </td>
                        {v.weeks.map((c) => (
                          <td key={c.index} className="border-r border-slate-100 px-3 py-2.5 text-center tabular-nums">
                            {c.paid ? <span className="font-bold text-emerald-600">₹{c.amount.toLocaleString('en-IN')}</span> : <span className="text-slate-300">—</span>}
                          </td>
                        ))}
                        <td className="border-l border-slate-200 px-4 py-2.5 text-right font-bold tabular-nums text-emerald-600">
                          ₹{v.total_paid.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {rentSubTab === 'active_list' && (
            <div className="p-6">
              <div className="border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="px-4 py-3 font-bold">Rider</th>
                      <th className="px-4 py-3 font-bold">Vehicle</th>
                      <th className="px-4 py-3 font-bold">Plan</th>
                      <th className="px-4 py-3 font-bold">Paid</th>
                      <th className="px-4 py-3 font-bold">Due</th>
                      <th className="px-4 py-3 font-bold">Status</th>
                      <th className="px-4 py-3 text-right font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hubRentals.filter((r) => r.status === 'active').map((r) => (
                      <tr key={r.id} className="border-b border-slate-100">
                        <td className="px-4 py-3 font-bold text-slate-900">{r.rider_name}</td>
                        <td className="px-4 py-3">{r.vehicle_code || '—'}</td>
                        <td className="px-4 py-3">{r.plan_name || '—'}</td>
                        <td className="px-4 py-3 font-bold text-emerald-600">₹{Number(r.total_paid).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 font-bold text-red-600">₹{Number(r.due_amount).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 uppercase">{r.payment_status}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setPayModalRental(r);
                              setPayForm({ amount: String(Number(r.due_amount) || 1400), payment_mode: 'upi', notes: 'Weekly rent payment' });
                            }}
                            className="bg-emerald-500 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-600"
                          >
                            Mark Paid
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ASSIGN & RETURN EV */}
      {activeTab === 'bookings' && (
        <div>
          <div className="flex items-center gap-2 border-b border-slate-200 bg-white px-5">
            {[
              { id: 'assign', label: 'Book / Assign EV' },
              { id: 'return', label: 'Return Vehicle & Settle' },
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setBookingSubTab(st.id as 'assign' | 'return')}
                className={`border-b-3 px-4 py-3 text-xs font-bold ${
                  bookingSubTab === st.id ? 'border-emerald-500 text-emerald-600' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {bookingMsg && (
            <div className="mx-6 mt-4 border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
              {bookingMsg}
            </div>
          )}

          {bookingSubTab !== 'return' && (
            <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-2">
              <form
                onSubmit={(e) => {
                  if (bookingMode === 'direct' && !preBookForm.vehicle) {
                    e.preventDefault();
                    setOpError('Select an available EV for Direct Booking, or switch Booking Type to Pre-Booking.');
                    return;
                  }
                  handleOfflinePreBook(e);
                }}
                className="flex flex-col gap-3.5 border border-slate-200 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900">
                    {bookingMode === 'direct' ? 'Direct Booking (Assign EV Now)' : 'Pre-Booking (No EV Available / Queue)'}
                  </h2>
                  <select
                    value={bookingMode}
                    onChange={(e) => {
                      const mode = e.target.value as 'direct' | 'pre_booking';
                      setBookingMode(mode);
                      if (mode === 'pre_booking') {
                        setPreBookForm((prev) => ({ ...prev, vehicle: '' }));
                        setPreBookVehicleSearch('');
                      }
                    }}
                    className={`border px-2.5 py-1 text-xs font-bold ${
                      bookingMode === 'direct'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-amber-400 bg-amber-50 text-amber-800'
                    }`}
                  >
                    <option value="direct" disabled={availableBookingVehicles.length === 0}>
                      Direct Booking ({availableBookingVehicles.length} EVs Available)
                    </option>
                    <option value="pre_booking">
                      Pre-Booking {availableBookingVehicles.length === 0 ? '(No EV Available)' : '(Queue)'}
                    </option>
                  </select>
                </div>
            <div className="relative">
              <input
                required={!preBookForm.rider}
                type="text"
                placeholder="Search Rider by name or phone *..."
                value={preBookRiderSearch}
                onFocus={() => setPreBookRiderOpen(true)}
                onBlur={() => setTimeout(() => setPreBookRiderOpen(false), 180)}
                onChange={(e) => {
                  setPreBookRiderSearch(e.target.value);
                  setPreBookRiderOpen(true);
                  if (!e.target.value.trim()) setPreBookForm({ ...preBookForm, rider: '' });
                }}
                className="w-full border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
              />
              {preBookRiderOpen && (
                <div className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto border border-slate-200 bg-white shadow-lg">
                  {riders
                    .filter((r) => {
                      const q = preBookRiderSearch.trim().toLowerCase();
                      return !q || r.full_name.toLowerCase().includes(q) || r.phone.toLowerCase().includes(q);
                    })
                    .slice(0, 12)
                    .map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setPreBookForm({ ...preBookForm, rider: String(r.id) });
                          setPreBookRiderSearch(`${r.full_name} (${r.phone})`);
                          setPreBookRiderOpen(false);
                        }}
                        className="flex w-full items-center justify-between border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-emerald-50"
                      >
                        <span className="font-bold text-slate-900">{r.full_name}</span>
                        <span className="text-slate-500">{r.phone}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
            <select required value={preBookForm.plan} onChange={(e) => setPreBookForm({ ...preBookForm, plan: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="">Select Rental Plan *</option>
              {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — ₹{p.price} ({p.billing_cycle})</option>)}
            </select>
            <select value={preBookForm.stand} onChange={(e) => setPreBookForm({ ...preBookForm, stand: e.target.value })} className="border border-slate-300 bg-white px-3 py-2 text-xs">
              <option value="">Select Stand / Hub</option>
              {stands.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <div className="relative">
              <input
                type="text"
                placeholder="Search available EV (optional for pre-booking)..."
                value={preBookVehicleSearch}
                onFocus={() => setPreBookVehicleOpen(true)}
                onBlur={() => setTimeout(() => setPreBookVehicleOpen(false), 180)}
                onChange={(e) => {
                  setPreBookVehicleSearch(e.target.value);
                  setPreBookVehicleOpen(true);
                  if (!e.target.value.trim()) setPreBookForm({ ...preBookForm, vehicle: '' });
                }}
                className="w-full border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 outline-none focus:border-emerald-500"
              />
              {preBookVehicleOpen && (
                <div className="absolute z-30 mt-1 max-h-48 w-full overflow-y-auto border border-slate-200 bg-white shadow-lg">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setPreBookForm({ ...preBookForm, vehicle: '' });
                      setPreBookVehicleSearch('');
                      setPreBookVehicleOpen(false);
                    }}
                    className="w-full border-b border-slate-100 px-3 py-2 text-left text-xs font-semibold text-slate-500 hover:bg-slate-50"
                  >
                    Leave Unassigned (Advance Pre-Booking)
                  </button>
                  {hubVehicles
                    .filter((v) => v.status === 'available')
                    .filter((v) => {
                      const q = preBookVehicleSearch.trim().toLowerCase();
                      return !q || v.registration_code.toLowerCase().includes(q) || v.model_name.toLowerCase().includes(q);
                    })
                    .slice(0, 12)
                    .map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setPreBookForm({ ...preBookForm, vehicle: String(v.id) });
                          setPreBookVehicleSearch(`${v.registration_code} (${v.model_name})`);
                          setPreBookVehicleOpen(false);
                        }}
                        className="flex w-full items-center justify-between border-b border-slate-100 px-3 py-2 text-left text-xs hover:bg-emerald-50"
                      >
                        <span className="font-bold text-slate-900">{v.registration_code}</span>
                        <span className="text-slate-500">{v.model_name}</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
            <input type="datetime-local" value={preBookForm.start_date} onChange={(e) => setPreBookForm({ ...preBookForm, start_date: e.target.value })} className="border border-slate-300 px-3 py-2 text-xs" />

            {bookingBreakdown && (
              <div className="border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                <div className="mb-2 flex items-center justify-between border-b border-emerald-200 pb-1.5 font-extrabold text-emerald-900">
                  <span>Initial Payment Breakdown</span>
                  <span>Weekly Day: {bookingBreakdown.collectionDayLabel}</span>
                </div>
                <div className="flex flex-col gap-1 text-slate-700">
                  <div className="flex justify-between">
                    <span>Days Covered (Start → {bookingBreakdown.collectionDayLabel})</span>
                    <strong>{bookingBreakdown.daysCount} day(s)</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Prorated Rent ({bookingBreakdown.daysCount} days)</span>
                    <strong>₹{bookingBreakdown.proratedRent.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Security Deposit</span>
                    <strong>₹{bookingBreakdown.deposit.toLocaleString('en-IN')}</strong>
                  </div>
                  <div className="mt-1 flex justify-between border-t border-emerald-200 pt-1.5 text-sm font-extrabold text-emerald-800">
                    <span>Total Initial Payable</span>
                    <span>₹{bookingBreakdown.totalPayable.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-[11px] text-emerald-700">
                    Next Payment Date: <strong>{bookingBreakdown.nextDueDateStr}</strong>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.01"
                placeholder={bookingBreakdown ? `Collect Now (₹${bookingBreakdown.totalPayable})` : 'Amount Collected Now (₹)'}
                value={preBookForm.paid_now}
                onChange={(e) => setPreBookForm({ ...preBookForm, paid_now: e.target.value })}
                className="border border-slate-300 px-3 py-2 text-xs"
              />
              <select
                value={preBookForm.payment_mode}
                onChange={(e) => setPreBookForm({ ...preBookForm, payment_mode: e.target.value })}
                className="border border-slate-300 bg-white px-3 py-2 text-xs"
              >
                <option value="upi">Payment Gateway (UPI / Card / Online)</option>
                <option value="wallet">Rider Wallet</option>
                <option value="wallet">Wallet</option>
              </select>
            </div>

            <button type="submit" className="bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600">
              {bookingMode === 'direct' ? 'Confirm Direct Booking & Assign EV' : 'Save Pre-Booking'}
            </button>
          </form>

          <div className="border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-sm font-bold text-slate-900">Advance Booking Queue</h2>
            <div className="flex flex-col gap-2.5">
              {hubRentals.filter((r) => r.status === 'pre_booking').map((b) => (
                <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 border border-slate-200 bg-slate-50 px-4 py-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{b.rider_name}</div>
                    <div className="text-slate-500">{b.plan_name || 'Rental Plan'}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      onChange={(e) => {
                        if (e.target.value) handleActivateBooking(b.id, Number(e.target.value));
                      }}
                      className="border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold"
                    >
                      <option value="">Assign EV & Activate...</option>
                      {hubVehicles.filter((v) => v.status === 'available').map((v) => (
                        <option key={v.id} value={v.id}>{v.registration_code} — {v.model_name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(b.id)}
                      className="border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-100"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
              {hubRentals.filter((r) => r.status === 'pre_booking').length === 0 && (
                <div className="py-8 text-center text-xs text-slate-400">No advance bookings queued.</div>
              )}
            </div>
          </div>
        </div>
          )}

          {bookingSubTab === 'return' && (
            <div className="p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-72">
                  <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search active EV or rider..."
                    value={returnSearch}
                    onChange={(e) => setReturnSearch(e.target.value)}
                    className="w-full border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900"
                  />
                </div>
                <span className="border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">
                  Early Return Policy:{' '}
                  <strong className={platformSettings?.refund_unused_rent_on_early_return ? 'text-emerald-600' : 'text-slate-900'}>
                    {platformSettings?.refund_unused_rent_on_early_return ? 'Refund Unused Rent to Wallet' : 'No Unused Rent Refund'}
                  </strong>
                </span>
              </div>

              <div className="overflow-x-auto border border-slate-200 bg-white">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                      <th className="px-4 py-3 font-bold">Vehicle</th>
                      <th className="px-4 py-3 font-bold">Rider</th>
                      <th className="px-4 py-3 font-bold">Plan</th>
                      <th className="px-4 py-3 font-bold">Next Payment Date</th>
                      <th className="px-4 py-3 font-bold">Dues</th>
                      <th className="px-4 py-3 text-right font-bold">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hubRentals
                      .filter((r) => r.status === 'active')
                      .filter((r) => {
                        if (!returnSearch.trim()) return true;
                        const q = returnSearch.toLowerCase();
                        return (r.vehicle_code || '').toLowerCase().includes(q) || (r.rider_name || '').toLowerCase().includes(q);
                      })
                      .map((r) => (
                        <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50">
                          <td className="px-4 py-3 font-bold text-slate-900">{r.vehicle_code || '—'}</td>
                          <td className="px-4 py-3 font-semibold text-emerald-700">{r.rider_name} ({r.rider_phone || '—'})</td>
                          <td className="px-4 py-3">{r.plan_name || 'Standard'}</td>
                          <td className="px-4 py-3 text-slate-600">
                            {r.next_due_date ? new Date(r.next_due_date).toLocaleDateString('en-IN') : '—'}
                          </td>
                          <td className={`px-4 py-3 font-bold ${Number(r.due_amount) > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                            ₹{Number(r.due_amount || 0).toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const now = new Date();
                                const localIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
                                setReturnForm({ return_date: localIso, deduction_amount: '0', notes: 'Vehicle returned in good condition' });
                                setReturnModalRental(r);
                              }}
                              className="bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                            >
                              Return &amp; Settle
                            </button>
                          </td>
                        </tr>
                      ))}
                    {hubRentals.filter((r) => r.status === 'active').length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">No active rented vehicles to return.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Vehicle Return Settlement Modal */}
      {returnModalRental && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-extrabold text-slate-900">
                Return Vehicle — {returnModalRental.vehicle_code}
              </h3>
              <button type="button" onClick={() => setReturnModalRental(null)} className="text-slate-500"><X size={16} /></button>
            </div>
            <form onSubmit={handleReturnVehicle} className="flex flex-col gap-3 p-5 text-xs">
              <div className="border border-slate-200 bg-slate-50 p-3">
                <div className="font-bold text-slate-900">Rider: {returnModalRental.rider_name}</div>
                <div className="mt-1 text-slate-600">
                  Next Rent Date: {returnModalRental.next_due_date ? new Date(returnModalRental.next_due_date).toLocaleDateString('en-IN') : '—'} •
                  Policy: <strong>{platformSettings?.refund_unused_rent_on_early_return ? 'Refund Unused Days' : 'No Early Refund'}</strong>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Return Date &amp; Time</label>
                <input
                  required
                  type="datetime-local"
                  value={returnForm.return_date}
                  onChange={(e) => setReturnForm({ ...returnForm, return_date: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Damage / Dues Deduction from Deposit (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={returnForm.deduction_amount}
                  onChange={(e) => setReturnForm({ ...returnForm, deduction_amount: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block font-bold uppercase text-slate-700">Return Remarks</label>
                <input
                  value={returnForm.notes}
                  onChange={(e) => setReturnForm({ ...returnForm, notes: e.target.value })}
                  className="w-full border border-slate-300 px-3 py-2"
                />
              </div>
              <button
                type="submit"
                disabled={returningEv}
                className="bg-emerald-500 py-2.5 font-bold text-white hover:bg-emerald-600"
              >
                {returningEv ? 'Processing Return...' : 'Confirm Return & Mark EV Available'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Record Rent Payment Modal */}
      {payModalRental && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-md border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h3 className="text-sm font-extrabold text-slate-900">Record Rent Payment — {payModalRental.rider_name}</h3>
              <button type="button" onClick={() => setPayModalRental(null)} className="text-slate-500"><X size={16} /></button>
            </div>
            <form onSubmit={handleRecordPayment} className="flex flex-col gap-3 p-5">
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Amount (₹)</label>
                <input required type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} className="w-full border border-slate-300 px-3 py-2 text-xs" />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold uppercase text-slate-700">Payment Mode</label>
                <select value={payForm.payment_mode} onChange={(e) => setPayForm({ ...payForm, payment_mode: e.target.value })} className="w-full border border-slate-300 bg-white px-3 py-2 text-xs">
                  <option value="upi">Payment Gateway (UPI / Card / Online)</option>
                  <option value="wallet">Rider Wallet</option>
                  <option value="wallet">Wallet</option>
                </select>
              </div>
              <button type="submit" className="bg-emerald-500 py-2.5 text-xs font-bold text-white hover:bg-emerald-600">
                Confirm & Mark Paid
              </button>
            </form>
          </div>
        </div>
      )}

      <ReceiptModal
        open={Boolean(receiptData)}
        onClose={() => setReceiptData(null)}
        data={receiptData}
      />
    </AppShell>
  );
}
