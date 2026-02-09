
export enum JobStatus {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  DELIVERED = 'Delivered'
}

export enum PaymentStatus {
  PAID = 'Paid',
  UNPAID = 'Unpaid',
  PARTIAL = 'Partial'
}

export type UserRole = 'admin' | 'worker' | 'inventory_manager' | 'super_admin';

export interface UserPermissions {
  repairMemos: boolean;
  stockInventory: boolean;
  suppliers: boolean;
  corporateClients: boolean;
  customers: boolean;
  invoices: boolean;
  reports: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export interface User {
  id: string;
  garageId: string;
  garageName: string;
  regNumber: string;
  email: string;
  phone: string;
  logo?: string;
  role: UserRole;
  language: string;
  currency: string;
  licenseExpiry: string;
  status: 'active' | 'suspended';
  permissions: UserPermissions;
}

export interface StaffMember {
  id: string;
  garage_id: string;
  name: string;
  phone: string;
  password?: string;
  role: 'worker' | 'inventory_manager';
  permissions: UserPermissions;
  created_at?: string;
}

export interface ServiceItem {
  name: string;
  price: number;
  quantity: number;
  inventory_id?: string;
}

export interface MaintenanceJob {
  id: string;
  garage_id: string;
  company_id?: string;
  customer_name?: string;
  customer_phone?: string;
  driver_name?: string;
  driver_phone?: string;
  vehicle_info: string;
  vehicle_type: 'Car' | 'Motorcycle';
  status: JobStatus;
  payment_status: PaymentStatus;
  payment_method: 'Cash' | 'Card';
  items: ServiceItem[];
  service_charge: number;
  discount: number;
  total_amount: number;
  paid_amount: number;
  work_description?: string;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  garage_id: string;
  supplier_id?: string;
  name: string;
  category: string;
  price: number;
  cost_price: number;
  stock: number;
}

export interface GarageProfile {
  name: string;
  logo: string;
  regNumber: string;
  phone: string;
  email: string;
  address: string;
  language: string;
  currency: string;
  securityPassword?: string;
}
