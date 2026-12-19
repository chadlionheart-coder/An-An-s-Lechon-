import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Product,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  UrgencyLevel,
  FulfillmentType,
  RecipientInfo,
  PaymentMethod,
  SupportTicket,
  AuditLogEntry,
} from '../types';
import { INITIAL_PRODUCTS } from '../services/seedData';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, query, limit } from 'firebase/firestore';
import { useAuth } from './AuthContext';

interface CreateOrderPayload {
  orderType: OrderType;
  fulfillmentType: FulfillmentType;
  deliveryAddress: string;
  deliveryLandmark?: string;
  deliveryFee: number;
  eventDate: string;
  eventTime: string;
  recipient: RecipientInfo;
  policyAccepted: boolean;
  specialInstructions?: string;
  items?: OrderItem[];
  customerSnapshot?: {
    fullName?: string;
    primaryPhone?: string;
    email?: string;
  };
}

export interface VerificationChecklist {
  matchedBankSms: boolean;
  exactAmountVerified: boolean;
  timestampVerified: boolean;
}

export interface PhoneInBookingPayload {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  orderType: OrderType;
  fulfillmentType: FulfillmentType;
  eventDate: string;
  eventTime: string;
  items: OrderItem[];
  deliveryFee: number;
  specialInstructions?: string;
}

interface OrderContextType {
  products: Product[];
  orders: Order[];
  cart: OrderItem[];
  cartCount: number;
  cartSubtotal: number;
  tickets: SupportTicket[];
  auditLogs: AuditLogEntry[];
  addToCart: (product: Product, quantity?: number, notes?: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, delta: number) => void;
  clearCart: () => void;
  createOrder: (payload: CreateOrderPayload) => Promise<Order>;
  createPhoneInBooking: (payload: PhoneInBookingPayload) => Promise<Order>;
  submitPaymentProof: (orderId: string, method: PaymentMethod, referenceNo: string, proofUrl: string) => Promise<void>;
  verifyPaymentWithChecklist: (
    orderId: string,
    isApproved: boolean,
    checklist?: VerificationChecklist,
    rejectionReason?: string
  ) => Promise<void>;
  updateOrderStatus: (orderId: string, newStatus: OrderStatus, note?: string) => Promise<void>;
  requestCancellation: (orderId: string, reason: string) => Promise<void>;
  resolveCancellation: (orderId: string, approve: boolean, feeRetained: number, note?: string) => Promise<void>;
  submitSupportClaim: (orderId: string, category: SupportTicket['category'], description: string, proofUrl?: string) => Promise<void>;
  updateProduct: (productId: string, updates: Partial<Product>) => Promise<void>;
  checkReferenceNumberExists: (refNumber: string, excludeOrderId?: string) => boolean;
  activeCustomerOrders: Order[];
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

const SAMPLE_ORDERS: Order[] = [
  {
    id: 'AN-2026-1001',
    customerId: 'cust-demo-cebu-01',
    customerSnapshot: {
      customerId: 'cust-demo-cebu-01',
      fullName: 'Maria Santos',
      primaryPhone: '0917 123 4567',
      email: 'maria.santos@gmail.com',
      defaultAddress: 'Unit 402, AppleOne Tower, Cebu Business Park, Cebu City',
    },
    recipient: { isOrderingForSelf: true },
    orderType: 'rush',
    urgencyLevel: 'critical',
    fulfillmentType: 'delivery',
    deliveryAddress: 'Unit 402, AppleOne Tower, Cebu Business Park, Cebu City',
    deliveryLandmark: 'Beside Ayala Center Cebu',
    deliveryFee: 250,
    eventDate: '2026-12-17',
    eventTime: '12:30',
    items: [
      {
        productId: 'prod-lechon-medium',
        name: 'Whole Lechon Medium (25-30 pax)',
        price: 9900,
        quantity: 1,
        servings: '25-30 persons',
        notes: 'Extra spicy tanglad stuffing',
      },
      {
        productId: 'prod-tray-ngohiong',
        name: 'Cebu Fried Ngohiong Tray (50 pcs)',
        price: 850,
        quantity: 1,
      },
    ],
    subtotal: 10750,
    totalAmount: 11000,
    depositRequired: 11000, // 100% for rush
    amountPaid: 11000,
    balanceDue: 0,
    orderStatus: 'preparing',
    paymentStatus: 'fully_paid',
    paymentMethod: 'gcash',
    paymentReference: 'GCASH-9821441829',
    paymentProofUrl: '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg',
    policyConsent: {
      accepted: true,
      policyVersion: 'RA11967-V1-2026',
      acceptedAt: '2026-12-17T08:15:00Z',
    },
    specialInstructions: 'Please ensure crispy skin upon delivery for noon lunch celebration.',
    createdAt: '2026-12-17T08:15:00Z',
    updatedAt: '2026-12-17T08:45:00Z',
  },
  {
    id: 'AN-2026-1002',
    customerId: 'cust-demo-02',
    customerSnapshot: {
      customerId: 'cust-demo-02',
      fullName: 'Atty. Roberto Tan',
      primaryPhone: '0922 693 8811',
      email: 'roberto.tan@lawfirm.ph',
      defaultAddress: 'Villa Aurora, Mabolo, Cebu City',
    },
    recipient: { isOrderingForSelf: true },
    orderType: 'reservation',
    urgencyLevel: 'due_soon',
    fulfillmentType: 'delivery',
    deliveryAddress: 'Villa Aurora, Mabolo, Cebu City',
    deliveryLandmark: 'Near Castle Peak Hotel',
    deliveryFee: 250,
    eventDate: '2026-12-18',
    eventTime: '18:00',
    items: [
      {
        productId: 'prod-pkg-fiesta-a',
        name: 'Fiesta Package A (Medium Lechon + Bam-i + Puso)',
        price: 11800,
        quantity: 1,
        servings: '25-30 persons',
      },
    ],
    subtotal: 11800,
    totalAmount: 12050,
    depositRequired: 6025, // 50%
    amountPaid: 6025,
    balanceDue: 6025,
    orderStatus: 'payment_under_review',
    paymentStatus: 'proof_submitted',
    paymentMethod: 'bdo',
    paymentReference: 'BDO-TRX-771920',
    paymentProofUrl: '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg',
    policyConsent: {
      accepted: true,
      policyVersion: 'RA11967-V1-2026',
      acceptedAt: '2026-12-16T14:20:00Z',
    },
    createdAt: '2026-12-16T14:20:00Z',
    updatedAt: '2026-12-16T14:25:00Z',
  },
  {
    id: 'AN-2026-1003',
    customerId: 'cust-demo-03',
    customerSnapshot: {
      customerId: 'cust-demo-03',
      fullName: 'Engr. Junrey Alcantara',
      primaryPhone: '0956 112 3344',
      email: 'junrey.alcantara@gmail.com',
      defaultAddress: 'Poblacion, Consolacion, Cebu',
    },
    recipient: {
      isOrderingForSelf: false,
      recipientName: 'Nanay Corazon Alcantara',
      recipientPhone: '0919 445 6677',
      deliveryAddress: 'Sitio Sudlon, Maguikay, Mandaue City',
      deliveryLandmark: 'Across Maguikay Elementary School',
    },
    orderType: 'advance_booking',
    urgencyLevel: 'scheduled',
    fulfillmentType: 'pickup',
    deliveryAddress: 'FBS Compound, Admacor, Maguikay, Mandaue City',
    deliveryFee: 0,
    eventDate: '2026-12-24',
    eventTime: '17:00',
    items: [
      {
        productId: 'prod-lechon-large',
        name: 'Whole Lechon Large (35-45 pax)',
        price: 11500,
        quantity: 1,
      },
      {
        productId: 'prod-snack-bilao',
        name: 'Special Assorted Kakanin Bilao',
        price: 800,
        quantity: 2,
      },
    ],
    subtotal: 13100,
    totalAmount: 13100,
    depositRequired: 6550, // 50%
    amountPaid: 6550,
    balanceDue: 6550,
    orderStatus: 'confirmed',
    paymentStatus: 'deposit_verified',
    paymentMethod: 'gcash',
    paymentReference: 'GCASH-445899201',
    paymentProofUrl: '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg',
    policyConsent: {
      accepted: true,
      policyVersion: 'RA11967-V1-2026',
      acceptedAt: '2026-12-15T11:00:00Z',
    },
    createdAt: '2026-12-15T11:00:00Z',
    updatedAt: '2026-12-15T12:00:00Z',
  },
];

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem('anan_products');
    if (!saved) return INITIAL_PRODUCTS;
    try {
      const parsed: Product[] = JSON.parse(saved);
      return parsed.map((p) => {
        if (p.imageUrl && (p.imageUrl.includes('photos.app.goo.gl') || p.imageUrl.includes('photos.google.com'))) {
          return { ...p, imageUrl: '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg' };
        }
        return p;
      });
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('anan_orders');
    return saved ? JSON.parse(saved) : SAMPLE_ORDERS;
  });

  const [cart, setCart] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem('anan_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const saved = localStorage.getItem('anan_tickets');
    return saved ? JSON.parse(saved) : [];
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    const saved = localStorage.getItem('anan_audit_logs');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('anan_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('anan_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('anan_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('anan_tickets', JSON.stringify(tickets));
  }, [tickets]);

  useEffect(() => {
    localStorage.setItem('anan_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  useEffect(() => {
    if (!db) return;

    try {
      const ordersCol = collection(db, 'orders');
      const q = query(ordersCol, limit(50));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const remoteOrders: Order[] = [];
            snapshot.forEach((docSnap) => {
              remoteOrders.push({ id: docSnap.id, ...docSnap.data() } as Order);
            });
            if (remoteOrders.length > 0) {
              setOrders((prev) => {
                const map = new Map<string, Order>();
                prev.forEach((o) => map.set(o.id, o));
                remoteOrders.forEach((o) => map.set(o.id, o));
                return Array.from(map.values()).sort(
                  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
              });
            }
          }
        },
        (err) => {
          console.warn('Live order sync fallback: using reactive local state.', err.message);
        }
      );

      return () => unsubscribe();
    } catch {
      // Local fallback
    }
  }, []);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const addToCart = (product: Product, quantity = 1, notes?: string) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + quantity, notes: notes || item.notes }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity,
          servings: product.servings,
          notes,
        },
      ];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as OrderItem[]
    );
  };

  const clearCart = () => setCart([]);

  const addAuditLog = (action: string, targetEntity: string, targetId: string, details?: Record<string, unknown>) => {
    const entry: AuditLogEntry = {
      id: `audit-${Date.now()}`,
      staffId: currentUser?.id || 'staff-admin',
      staffName: currentUser?.fullName || 'Authorized Staff',
      action,
      targetEntity,
      targetId,
      details,
      timestamp: new Date().toISOString(),
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  /**
   * Reference Number Uniqueness check (Prevents duplicate/recycled payment proof submissions)
   */
  const checkReferenceNumberExists = (refNumber: string, excludeOrderId?: string): boolean => {
    const cleanRef = refNumber.trim().toLowerCase();
    if (!cleanRef) return false;
    return orders.some(
      (o) =>
        o.id !== excludeOrderId &&
        o.paymentReference &&
        o.paymentReference.trim().toLowerCase() === cleanRef
    );
  };

  const createOrder = async (payload: CreateOrderPayload): Promise<Order> => {
    const orderItems: OrderItem[] = (payload.items && payload.items.length > 0) ? payload.items : cart;
    if (orderItems.length === 0) {
      throw new Error('Please select at least one lechon item before confirming your order.');
    }

    const orderId = `AN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalAmount = subtotal + payload.deliveryFee;

    const depositRequired = payload.orderType === 'rush' ? totalAmount : Math.ceil(totalAmount * 0.5);

    const urgencyLevel: UrgencyLevel =
      payload.orderType === 'rush'
        ? 'critical'
        : payload.orderType === 'reservation'
        ? 'due_soon'
        : 'scheduled';

    const customerId = currentUser?.id || `cust-guest-${Date.now()}`;
    const customerFullName = currentUser?.fullName || payload.customerSnapshot?.fullName || payload.recipient.recipientName || 'Valued Customer';
    const customerPhone = currentUser?.primaryPhone || payload.customerSnapshot?.primaryPhone || payload.recipient.recipientPhone || '0917 123 4567';
    const customerAddress = currentUser?.defaultAddress || payload.deliveryAddress;

    const newOrder: Order = {
      id: orderId,
      customerId,
      customerSnapshot: {
        customerId,
        fullName: customerFullName,
        primaryPhone: customerPhone,
        email: currentUser?.email || payload.customerSnapshot?.email || '',
        defaultAddress: customerAddress,
      },
      recipient: payload.recipient,
      orderType: payload.orderType,
      urgencyLevel,
      fulfillmentType: payload.fulfillmentType,
      deliveryAddress: payload.deliveryAddress,
      deliveryLandmark: payload.deliveryLandmark,
      deliveryFee: payload.deliveryFee,
      eventDate: payload.eventDate,
      eventTime: payload.eventTime,
      items: [...orderItems],
      subtotal,
      totalAmount,
      depositRequired,
      amountPaid: 0,
      balanceDue: totalAmount,
      orderStatus: 'submitted',
      paymentStatus: 'unpaid',
      policyConsent: {
        accepted: payload.policyAccepted,
        policyVersion: 'RA11967-V1-2026',
        acceptedAt: new Date().toISOString(),
      },
      specialInstructions: payload.specialInstructions,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();

    try {
      if (db) {
        await setDoc(doc(db, 'orders', orderId), newOrder);
      }
    } catch {
      // Local reactive fallback
    }

    return newOrder;
  };

  /**
   * Phone-In Booking for Operations Staff (Traditional/Senior Patrons)
   */
  const createPhoneInBooking = async (payload: PhoneInBookingPayload): Promise<Order> => {
    const orderId = `AN-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const subtotal = payload.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const totalAmount = subtotal + payload.deliveryFee;
    const depositRequired = payload.orderType === 'rush' ? totalAmount : Math.ceil(totalAmount * 0.5);

    const urgencyLevel: UrgencyLevel =
      payload.orderType === 'rush'
        ? 'critical'
        : payload.orderType === 'reservation'
        ? 'due_soon'
        : 'scheduled';

    const phoneInOrder: Order = {
      id: orderId,
      customerId: `phone-caller-${Date.now()}`,
      customerSnapshot: {
        customerId: `phone-caller-${Date.now()}`,
        fullName: payload.customerName,
        primaryPhone: payload.customerPhone,
        defaultAddress: payload.customerAddress,
      },
      recipient: {
        isOrderingForSelf: true,
      },
      orderType: payload.orderType,
      urgencyLevel,
      fulfillmentType: payload.fulfillmentType,
      deliveryAddress: payload.customerAddress,
      deliveryFee: payload.deliveryFee,
      eventDate: payload.eventDate,
      eventTime: payload.eventTime,
      items: payload.items,
      subtotal,
      totalAmount,
      depositRequired,
      amountPaid: 0,
      balanceDue: totalAmount,
      orderStatus: 'submitted',
      paymentStatus: 'unpaid',
      policyConsent: {
        accepted: true,
        policyVersion: 'RA11967-PHONE-AGREED',
        acceptedAt: new Date().toISOString(),
      },
      specialInstructions: payload.specialInstructions
        ? `[PHONE-IN ORDER]: ${payload.specialInstructions}`
        : '[PHONE-IN ORDER taken by staff]',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setOrders((prev) => [phoneInOrder, ...prev]);

    addAuditLog('CREATED_PHONE_IN_BOOKING', 'Order', orderId, {
      customerName: payload.customerName,
      phone: payload.customerPhone,
      totalAmount,
    });

    try {
      if (db) {
        await setDoc(doc(db, 'orders', orderId), phoneInOrder);
      }
    } catch {
      // Local fallback
    }

    return phoneInOrder;
  };

  /**
   * Submit Payment Proof with Reference Uniqueness Check
   */
  const submitPaymentProof = async (
    orderId: string,
    method: PaymentMethod,
    referenceNo: string,
    proofUrl: string
  ) => {
    // Enforce uniqueness
    if (checkReferenceNumberExists(referenceNo, orderId)) {
      throw new Error(
        `Reference Number "${referenceNo}" has already been submitted for another order. Please check your official receipt.`
      );
    }

    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const updated: Order = {
            ...order,
            paymentMethod: method,
            paymentReference: referenceNo.trim(),
            paymentProofUrl: proofUrl,
            paymentStatus: 'proof_submitted',
            orderStatus: 'payment_under_review',
            updatedAt: new Date().toISOString(),
          };

          if (db) {
            setDoc(doc(db, 'orders', orderId), updated, { merge: true }).catch(() => {});
          }

          return updated;
        }
        return order;
      })
    );
  };

  /**
   * Two-Party Verification Checklist for Staff
   */
  const verifyPaymentWithChecklist = async (
    orderId: string,
    isApproved: boolean,
    checklist?: VerificationChecklist,
    rejectionReason?: string
  ) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const paidAmount = isApproved ? order.depositRequired : order.amountPaid;
          const balance = order.totalAmount - paidAmount;
          const updated: Order = {
            ...order,
            paymentStatus: isApproved ? (balance === 0 ? 'fully_paid' : 'deposit_verified') : 'rejected',
            orderStatus: isApproved ? 'confirmed' : 'awaiting_payment',
            amountPaid: paidAmount,
            balanceDue: balance,
            updatedAt: new Date().toISOString(),
          };

          addAuditLog(
            isApproved ? 'VERIFIED_PAYMENT_WITH_CHECKLIST' : 'REJECTED_PAYMENT',
            'Order',
            orderId,
            {
              reason: rejectionReason,
              amount: paidAmount,
              checklist,
              verifiedBy: currentUser?.fullName,
            }
          );

          if (db) {
            setDoc(doc(db, 'orders', orderId), updated, { merge: true }).catch(() => {});
          }

          return updated;
        }
        return order;
      })
    );
  };

  const updateOrderStatus = async (orderId: string, newStatus: OrderStatus, note?: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const updated: Order = {
            ...order,
            orderStatus: newStatus,
            internalNotes: note || order.internalNotes,
            updatedAt: new Date().toISOString(),
          };

          addAuditLog('UPDATED_STATUS', 'Order', orderId, { from: order.orderStatus, to: newStatus, note });

          if (db) {
            setDoc(doc(db, 'orders', orderId), updated, { merge: true }).catch(() => {});
          }

          return updated;
        }
        return order;
      })
    );
  };

  const requestCancellation = async (orderId: string, reason: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const updated: Order = {
            ...order,
            orderStatus: 'cancellation_requested',
            cancellationReason: reason,
            updatedAt: new Date().toISOString(),
          };

          if (db) {
            setDoc(doc(db, 'orders', orderId), updated, { merge: true }).catch(() => {});
          }

          return updated;
        }
        return order;
      })
    );
  };

  const resolveCancellation = async (orderId: string, approve: boolean, feeRetained: number, note?: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id === orderId) {
          const updated: Order = {
            ...order,
            orderStatus: approve ? 'cancelled' : 'confirmed',
            cancellationApprovedFee: approve ? feeRetained : 0,
            internalNotes: note || order.internalNotes,
            updatedAt: new Date().toISOString(),
          };

          addAuditLog(
            approve ? 'APPROVED_CANCELLATION' : 'DENIED_CANCELLATION',
            'Order',
            orderId,
            { feeRetained, note }
          );

          if (db) {
            setDoc(doc(db, 'orders', orderId), updated, { merge: true }).catch(() => {});
          }

          return updated;
        }
        return order;
      })
    );
  };

  const submitSupportClaim = async (
    orderId: string,
    category: SupportTicket['category'],
    description: string,
    proofUrl?: string
  ) => {
    if (!currentUser) return;
    const ticket: SupportTicket = {
      id: `ticket-${Date.now()}`,
      orderId,
      customerId: currentUser.id,
      category,
      status: 'open',
      description,
      proofImageUrl: proofUrl,
      reportedAt: new Date().toISOString(),
    };

    setTickets((prev) => [ticket, ...prev]);

    if (db) {
      setDoc(doc(db, 'supportTickets', ticket.id), ticket).catch(() => {});
    }
  };

  const updateProduct = async (productId: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((prod) => {
        if (prod.id === productId) {
          const updated = { ...prod, ...updates };
          addAuditLog('UPDATED_PRODUCT', 'Product', productId, updates);
          return updated;
        }
        return prod;
      })
    );
  };

  const activeCustomerOrders = currentUser
    ? orders.filter((o) => o.customerId === currentUser.id)
    : orders;

  return (
    <OrderContext.Provider
      value={{
        products,
        orders,
        cart,
        cartCount,
        cartSubtotal,
        tickets,
        auditLogs,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        createOrder,
        createPhoneInBooking,
        submitPaymentProof,
        verifyPaymentWithChecklist,
        updateOrderStatus,
        requestCancellation,
        resolveCancellation,
        submitSupportClaim,
        updateProduct,
        checkReferenceNumberExists,
        activeCustomerOrders,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
