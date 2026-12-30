export interface Stand {
  id: number;
  name: string;
  address: string;
  city: string;
  phone?: string;
  google_maps_url?: string;
  image_url?: string;
  capacity: number;
  is_active: boolean;
  created_at: string;
}

export interface StandOverview {
  id: number;
  name: string;
  city: string;
  address: string;
  phone?: string;
  google_maps_url?: string;
  image_url?: string;
  capacity: number;
  total_vehicles: number;
  available_vehicles: number;
  rented_vehicles: number;
  maintenance_vehicles: number;
  active_rentals: number;
  pre_bookings: number;
  revenue: number;
  dues: number;
  staff: { id: number; user__username: string; role: string; phone: string }[];
}

export interface StaffMember {
  id: number;
  user: number;
  username: string;
  email: string;
  full_name: string;
  role: 'admin' | 'ops_manager' | 'manager' | 'technician';
  phone: string;
  assigned_stands: number[];
  stand_names: string[];
  is_active: boolean;
  created_at: string;
}

export interface Rider {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  kyc_status: 'pending' | 'approved' | 'rejected';
  wallet_balance: string;
  security_deposit: string;
  noc_issued?: boolean;
  noc_number?: string;
  noc_notes?: string;
  noc_issued_at?: string | null;
  kyc_document_url?: string;
  is_blocked?: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Vehicle {
  id: number;
  registration_code: string;
  model_name: string;
  battery_id: string;
  stand: number | null;
  stand_name?: string;
  status: 'available' | 'rented' | 'maintenance' | 'retired';
  health_score: number;
  image_url?: string;
  latitude?: number;
  longitude?: number;
  is_immobilized?: boolean;
  last_location_at?: string;
  rental_due_amount?: number;
  total_due_amount?: number;
  active_rider_name?: string;
  created_at: string;
}

export interface SparePart {
  id: number;
  name: string;
  sku: string;
  hsn_code?: string;
  gst_percent?: string;
  image_url?: string;
  category: string;
  unit_price: string;
  stock_qty: number;
  created_at: string;
}

export interface ServiceCatalogItem {
  id: number;
  name: string;
  category: string;
  base_price: string;
  estimated_minutes: number;
  is_active: boolean;
}

export interface RentalPlan {
  id: number;
  name: string;
  billing_cycle: 'daily' | 'weekly' | 'monthly';
  price: string;
  security_deposit: string;
  stand?: number | null;
  stand_name?: string;
  vehicle?: number | null;
  vehicle_code?: string;
  vehicle_model?: string;
  is_active: boolean;
  created_at: string;
}

export interface RentalContract {
  id: number;
  rider: number;
  rider_name?: string;
  rider_phone?: string;
  vehicle: number | null;
  vehicle_code?: string;
  plan: number | null;
  plan_name?: string;
  billing_cycle?: string;
  stand: number | null;
  status: 'pre_booking' | 'active' | 'completed' | 'cancelled';
  start_date: string | null;
  next_due_date: string | null;
  end_date: string | null;
  total_paid: string;
  due_amount: string;
  payment_status: 'paid' | 'pending' | 'overdue';
  created_at: string;
}

export interface ServiceTicket {
  id: number;
  vehicle: number | null;
  vehicle_code: string;
  vehicle_stand_id?: number | null;
  manual_vehicle_code: string;
  rider: number | null;
  rider_name?: string;
  rider_phone?: string;
  assigned_technician?: number | null;
  assigned_technician_name?: string;
  completed_by?: number | null;
  completed_by_name?: string;
  completed_at?: string | null;
  service_type: string;
  notes: string;
  parts_summary: string;
  parts_cost: string;
  parts_paid_amount?: string;
  labor_cost: string;
  waived_labor: boolean;
  total_amount: string;
  billed_to: 'company' | 'rider';
  payment_status: 'paid' | 'partial' | 'pending';
  payment_mode: string;
  status: 'reported' | 'in_progress' | 'parts_only' | 'completed';
  image_url?: string;
  created_at: string;
}

export interface WalletRequest {
  id: number;
  rider: number;
  rider_name?: string;
  rider_phone?: string;
  amount: string;
  utr_reference: string;
  status: 'pending' | 'approved' | 'rejected';
  remarks: string;
  created_at: string;
}

export interface LedgerTransaction {
  id: number;
  rider: number | null;
  rider_name?: string;
  category: 'rental' | 'service' | 'wallet' | 'deposit' | 'refund';
  direction: 'credit' | 'debit';
  amount: string;
  payment_mode: string;
  reference: string;
  notes: string;
  created_at: string;
}

export interface PlatformSettings {
  id: number;
  weekly_collection_day: string;
  weekly_cycle_mode: 'prepaid' | 'postpaid';
  weekly_schedule_rule: 'fixed_day' | 'cycle_boundary';
  upi_id: string;
  upi_merchant_name: string;
  monthly_free_swaps: number;
  extra_swap_fee: string;
  auto_assign_service_technician?: boolean;
  refund_unused_rent_on_early_return?: boolean;
  gst_mode?: 'include' | 'exclude';
  online_only_payments?: boolean;
  vehicle_allotment_mode?: string;
  auto_approve_kyc?: boolean;
  whatsapp_broadcast_enabled?: boolean;
  fcm_broadcast_enabled?: boolean;
  auto_broadcast_enabled?: boolean;
  auto_broadcast_rent_due?: boolean;
  auto_broadcast_kyc_approved?: boolean;
  auto_broadcast_vehicle_assigned?: boolean;
  auto_broadcast_service_updates?: boolean;
  whatsapp_phone_number_id?: string;
  whatsapp_access_token?: string;
  fcm_server_key?: string;
}

export interface BroadcastMessage {
  id: number;
  title: string;
  message: string;
  audience: 'all' | 'active_riders' | 'overdue_riders';
  created_at: string;
}
