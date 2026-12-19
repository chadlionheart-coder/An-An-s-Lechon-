export type ProductCategory = 'whole_lechon' | 'package' | 'belly' | 'food_tray' | 'kakanin';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  servings: string;
  weightEstimate?: string;
  inclusions?: string[];
  isAvailable: boolean;
  minLeadTimeHours: number; // e.g. 4 for rush, 24 for standard
  description: string;
  imageUrl?: string;
}

export type OrderType = 'rush' | 'reservation' | 'advance_booking';
export type UrgencyLevel = 'critical' | 'due_soon' | 'scheduled' | 'normal';
export type FulfillmentType = 'pickup' | 'delivery';

export type OrderStatus =
  | 'draft'
  | 'submitted'
  | 'awaiting_payment'
  | 'payment_under_review'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'completed'
  | 'cancellation_requested'
  | 'cancelled'
  | 'rebooking_requested'
  | 'rebooked';

export type PaymentStatus =
  | 'unpaid'
  | 'proof_submitted'
  | 'deposit_verified'
  | 'fully_paid'
  | 'rejected'
  | 'refunded';

export type PaymentMethod = 'cash_in_person' | 'gcash' | 'bdo' | 'bpi' | 'cash_on_pickup';

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  servings?: string;
  notes?: string;
}

export interface CustomerSnapshot {
  customerId: string;
  fullName: string;
  primaryPhone: string;
  email?: string;
  defaultAddress?: string;
}

export interface RecipientInfo {
  isOrderingForSelf: boolean;
  recipientName?: string;
  recipientPhone?: string;
  deliveryAddress?: string;
  deliveryLandmark?: string;
}

export interface PolicyConsentRecord {
  accepted: boolean;
  policyVersion: string;
  acceptedAt: string;
  customerIp?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerSnapshot: CustomerSnapshot;
  recipient: RecipientInfo;
  orderType: OrderType;
  urgencyLevel: UrgencyLevel;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  deliveryLandmark?: string;
  deliveryFee: number;
  eventDate: string; // YYYY-MM-DD
  eventTime: string; // HH:mm
  items: OrderItem[];
  subtotal: number;
  totalAmount: number;
  depositRequired: number; // 50% or 100%
  amountPaid: number;
  balanceDue: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentReference?: string;
  paymentProofUrl?: string;
  policyConsent: PolicyConsentRecord;
  specialInstructions?: string;
  internalNotes?: string;
  cancellationReason?: string;
  cancellationApprovedFee?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  paymentMethod: PaymentMethod;
  amount: number;
  referenceNumber: string;
  proofImageUrl: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  verifiedByStaffId?: string;
  verifiedAt?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface StatusHistoryEvent {
  id: string;
  orderId: string;
  fromStatus: OrderStatus;
  toStatus: OrderStatus;
  updatedBy: string;
  note?: string;
  timestamp: string;
}

export interface SavedAddress {
  id: string;
  label: string; // 'Home', 'Work', 'Party Venue'
  address: string;
  landmark?: string;
}

export interface CustomerProfile {
  id: string;
  fullName: string;
  primaryPhone: string;
  alternatePhones: string[];
  email?: string;
  defaultAddress?: string;
  savedAddresses: SavedAddress[];
  dateOfBirth?: string; // Optional
  occasionGreetingConsent: boolean;
  isLoyalCustomer: boolean;
  loyaltyDesignatedBy?: string;
  loyaltyDesignatedAt?: string;
  loyaltyNotes?: string;
  orderCount: number;
  createdAt: string;

  // Security & Two-Factor Authentication (2FA)
  twoFactorEnabled?: boolean;
  twoFactorVerifiedAt?: string;
  biometricsRegistered?: boolean;
  biometricConsent?: boolean;
  biometricRegisteredAt?: string;
  registrationDevice?: 'mobile' | 'desktop' | 'tablet';
  accountStatus?: 'active' | 'suspended' | 'pending_approval';

  // Multi-Account Management
  multiAccountAllowed?: boolean; // When true, Super Admin approved multiple accounts
  multiAccountApprovedBy?: string;
  multiAccountApprovedAt?: string;
  multiAccountNotes?: string;
  linkedAccountId?: string;
}

export interface MultiAccountRequest {
  id: string;
  customerId?: string;
  fullName: string;
  phone: string;
  address: string;
  reason: string;
  status: 'pending' | 'approved' | 'denied';
  deviceInfo?: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  adminNotes?: string;
}

export type UserRole = 'customer' | 'operations_manager' | 'super_admin';

export interface StaffProfile {
  id: string;
  fullName: string;
  email: string;
  role: 'super_admin' | 'operations_manager';
  isActive: boolean;
  canManagePrices: boolean;
  canVerifyPayments: boolean;
  canApproveCancellations: boolean;
}

export interface SupportTicket {
  id: string;
  orderId: string;
  customerId: string;
  category: 'order_defect_claim' | 'delivery_delay' | 'payment_issue' | 'modification' | 'general';
  status: 'open' | 'under_review' | 'resolved' | 'rejected';
  description: string;
  proofImageUrl?: string;
  resolution?: string;
  reportedAt: string;
  resolvedAt?: string;
  assignedStaffId?: string;
}

export interface AuditLogEntry {
  id: string;
  staffId: string;
  staffName: string;
  action: string;
  targetEntity: string;
  targetId: string;
  details?: Record<string, unknown>;
  timestamp: string;
}

export interface CebuDeliveryZone {
  city: string;
  baseFee: number;
  estimatedLeadMins: number;
  pickupAddress?: string;
  lat?: number;
  lng?: number;
}
