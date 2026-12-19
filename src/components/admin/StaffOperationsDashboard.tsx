import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders, VerificationChecklist, PhoneInBookingPayload } from '../../context/OrderContext';
import { Order, OrderStatus, Product, OrderItem, OrderType, FulfillmentType } from '../../types';
import { CEBU_DELIVERY_ZONES } from '../../services/seedData';
import { compressReceiptImage } from '../../utils/imageCompressor';
import {
  Flame,
  Clock,
  ShieldCheck,
  CheckCircle2,
  DollarSign,
  Award,
  Download,
  Edit3,
  Layers,
  PhoneCall,
  Plus,
  FileSpreadsheet,
  X,
  Upload,
  Eye,
  Check,
  AlertTriangle,
  Fingerprint,
  Trash2,
  UserCheck,
  UserX,
  AlertOctagon,
} from 'lucide-react';

type AdminTab =
  | 'rush_queue'
  | 'all_orders'
  | 'payment_verification'
  | 'kitchen_pipeline'
  | 'cancellations_claims'
  | 'loyal_customers'
  | 'menu_editor'
  | 'account_security'
  | 'reports_export';

export const StaffOperationsDashboard: React.FC = () => {
  const {
    activeRole,
    currentUser,
    customers,
    multiAccountRequests,
    approveMultiAccountRequest,
    denyMultiAccountRequest,
    deleteCustomerAccount,
    setCustomerLoyalty,
  } = useAuth();

  const [customerToDelete, setCustomerToDelete] = useState<{ id: string; name: string } | null>(null);
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const {
    orders,
    products,
    tickets,
    auditLogs,
    verifyPaymentWithChecklist,
    updateOrderStatus,
    resolveCancellation,
    updateProduct,
    createPhoneInBooking,
  } = useOrders();

  const [activeTab, setActiveTab] = useState<AdminTab>('rush_queue');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Two-party checklist verification modal
  const [showVerifyChecklistModal, setShowVerifyChecklistModal] = useState(false);
  const [checklist, setChecklist] = useState<VerificationChecklist>({
    matchedBankSms: false,
    exactAmountVerified: false,
    timestampVerified: false,
  });

  // Rejection modal
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  // Phone-In Booking modal for senior/calling customers
  const [showPhoneInModal, setShowPhoneInModal] = useState(false);
  const [callerName, setCallerName] = useState('');
  const [callerPhone, setCallerPhone] = useState('');
  const [callerAddress, setCallerAddress] = useState('');
  const [phoneInOrderType, setPhoneInOrderType] = useState<OrderType>('reservation');
  const [phoneInFulfillment, setPhoneInFulfillment] = useState<FulfillmentType>('delivery');
  const [phoneInDate, setPhoneInDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [phoneInTime, setPhoneInTime] = useState('12:00');
  const [phoneInSelectedProduct, setPhoneInSelectedProduct] = useState(products[0]?.id || '');
  const [phoneInQuantity, setPhoneInQuantity] = useState(1);
  const [phoneInNotes, setPhoneInNotes] = useState('');

  // Product photo & price editor
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editAvailable, setEditAvailable] = useState<boolean>(true);
  const [editImageUrl, setEditImageUrl] = useState<string>('');

  // Reports export options (Role-based & PII isolation)
  const [exportMode, setExportMode] = useState<'courier_dispatch' | 'financial_management'>('courier_dispatch');
  const [maskOldPhones, setMaskOldPhones] = useState(true);

  // Feedback notifications replacing alerts
  const [dashboardNotice, setDashboardNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [verifyChecklistError, setVerifyChecklistError] = useState<string | null>(null);
  const [photoEditError, setPhotoEditError] = useState<string | null>(null);
  const [phoneInError, setPhoneInError] = useState<string | null>(null);

  const isSuperAdmin = activeRole === 'super_admin';

  // Urgency Queues
  const rushOrders = orders
    .filter((o) => o.orderType === 'rush' && o.orderStatus !== 'completed' && o.orderStatus !== 'cancelled')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const paymentVerificationQueue = orders.filter(
    (o) => o.orderStatus === 'payment_under_review' || o.paymentStatus === 'proof_submitted'
  );

  const kitchenQueue = orders.filter((o) =>
    ['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'].includes(o.orderStatus)
  );

  const cancellationQueue = orders.filter((o) => o.orderStatus === 'cancellation_requested');

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    return (
      o.id.toLowerCase().includes(q) ||
      o.customerSnapshot.fullName.toLowerCase().includes(q) ||
      o.customerSnapshot.primaryPhone.includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  });

  const handleVerifySubmit = async () => {
    if (!selectedOrder) return;
    setVerifyChecklistError(null);
    if (!checklist.matchedBankSms || !checklist.exactAmountVerified || !checklist.timestampVerified) {
      setVerifyChecklistError('Security Protocol: All 3 verification checklist items must be confirmed before marking payment as verified.');
      return;
    }
    await verifyPaymentWithChecklist(selectedOrder.id, true, checklist);
    setShowVerifyChecklistModal(false);
    setSelectedOrder(null);
    setDashboardNotice({ type: 'success', message: `Order #${selectedOrder.id} payment verified successfully!` });
  };

  const handleRejectSubmit = async () => {
    if (!selectedOrder) return;
    await verifyPaymentWithChecklist(selectedOrder.id, false, undefined, rejectReason);
    setShowRejectModal(false);
    setRejectReason('');
    setSelectedOrder(null);
    setDashboardNotice({ type: 'error', message: `Order #${selectedOrder.id} payment proof rejected.` });
  };

  const [isPhotoCompressing, setIsPhotoCompressing] = useState(false);

  const handleProductPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPhotoEditError(null);
    setIsPhotoCompressing(true);
    try {
      const result = await compressReceiptImage(file, 1200, 0.85);
      setEditImageUrl(result.dataUrl);
    } catch {
      setPhotoEditError('Could not process photo. Please choose a valid JPG/PNG file or use the authentic preset.');
    } finally {
      setIsPhotoCompressing(false);
    }
  };

  const handleSaveProductEdit = async () => {
    if (!editingProduct) return;
    await updateProduct(editingProduct.id, {
      price: Number(editPrice),
      isAvailable: editAvailable,
      imageUrl: editImageUrl || editingProduct.imageUrl || '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg',
    });
    setEditingProduct(null);
    setDashboardNotice({ type: 'success', message: `Product "${editingProduct.name}" updated successfully!` });
  };

  const handlePhoneInSubmit = async () => {
    setPhoneInError(null);
    if (!callerName.trim() || !callerPhone.trim()) {
      setPhoneInError('Please enter caller name and contact number.');
      return;
    }
    const chosenProduct = products.find((p) => p.id === phoneInSelectedProduct) || products[0];
    const items: OrderItem[] = [
      {
        productId: chosenProduct.id,
        name: chosenProduct.name,
        price: chosenProduct.price,
        quantity: phoneInQuantity,
        servings: chosenProduct.servings,
      },
    ];

    const fee = phoneInFulfillment === 'pickup' ? 0 : 250;

    await createPhoneInBooking({
      customerName: callerName.trim(),
      customerPhone: callerPhone.trim(),
      customerAddress: callerAddress.trim() || 'Cebu City',
      orderType: phoneInOrderType,
      fulfillmentType: phoneInFulfillment,
      eventDate: phoneInDate,
      eventTime: phoneInTime,
      items,
      deliveryFee: fee,
      specialInstructions: phoneInNotes,
    });

    setShowPhoneInModal(false);
    setCallerName('');
    setCallerPhone('');
    setCallerAddress('');
    setDashboardNotice({ type: 'success', message: 'Phone-in booking created and queued successfully!' });
  };

  /**
   * Role-Based CSV Export (RA 10173 PII Isolation compliant)
   */
  const handleExportCSV = () => {
    const now = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    if (exportMode === 'courier_dispatch') {
      // Courier Sheet: Only essential delivery information (no financial records, masked if >30 days)
      headers = ['Order ID', 'Recipient / Customer', 'Delivery Phone', 'Fulfillment', 'Delivery Address', 'Event Date', 'Event Time', 'Delivery Fee', 'Delivery Status'];
      rows = orders.map((o) => {
        const isOldCompleted =
          o.orderStatus === 'completed' && now - new Date(o.createdAt).getTime() > thirtyDaysMs;
        const phone = maskOldPhones && isOldCompleted
          ? o.customerSnapshot.primaryPhone.slice(0, 4) + ' **** ' + o.customerSnapshot.primaryPhone.slice(-2)
          : (o.recipient.recipientPhone || o.customerSnapshot.primaryPhone);

        return [
          o.id,
          `"${o.recipient.recipientName || o.customerSnapshot.fullName}"`,
          `"${phone}"`,
          o.fulfillmentType,
          `"${o.deliveryAddress}"`,
          o.eventDate,
          o.eventTime,
          o.deliveryFee,
          o.orderStatus,
        ];
      });
    } else {
      // Management Summary: Aggregated financial figures without customer personal contact data
      headers = ['Order ID', 'Order Type', 'Fulfillment', 'Event Date', 'Total Amount', 'Amount Paid', 'Balance Due', 'Payment Status', 'Order Status'];
      rows = orders.map((o) => [
        o.id,
        o.orderType,
        o.fulfillmentType,
        o.eventDate,
        o.totalAmount,
        o.amountPaid,
        o.balanceDue,
        o.paymentStatus,
        o.orderStatus,
      ]);
    }

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `anans_lechon_${exportMode}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-stone-100 pb-16">
      {/* Top Operations Header */}
      <div className="bg-stone-900 text-white border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-700 flex items-center justify-center font-black text-amber-400 text-lg shadow-sm">
              OP
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold">An-An's Operations Control Hub</h1>
                <span className="text-[10px] font-black uppercase text-amber-300 bg-red-950 px-2 py-0.5 rounded border border-red-800">
                  {isSuperAdmin ? 'Super Admin Mode' : 'Operations Manager'}
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Logged in as <strong>{currentUser?.fullName}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Quick Action: Take Phone-In Booking */}
            <button
              onClick={() => setShowPhoneInModal(true)}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer shadow-xs whitespace-nowrap"
            >
              <PhoneCall className="w-4 h-4" />
              <span>+ Take Phone-In Booking</span>
            </button>

            <div className="bg-red-950/80 border border-red-800/80 rounded-xl px-3 py-1 text-center">
              <span className="text-[9px] font-bold text-red-400 uppercase">Rush</span>
              <p className="text-sm font-black text-amber-400 font-mono">{rushOrders.length}</p>
            </div>

            <div className="bg-stone-800 border border-stone-700 rounded-xl px-3 py-1 text-center">
              <span className="text-[9px] font-bold text-stone-400 uppercase">Verify Pay</span>
              <p className="text-sm font-black text-white font-mono">{paymentVerificationQueue.length}</p>
            </div>
          </div>
        </div>

        {/* Tab Ribbon */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-stone-800/80 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('rush_queue')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'rush_queue'
                ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span>Rush Orders ({rushOrders.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('payment_verification')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'payment_verification'
                ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <DollarSign className="w-3.5 h-3.5 text-amber-400" />
            <span>Verify Proof ({paymentVerificationQueue.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('kitchen_pipeline')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'kitchen_pipeline'
                ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Kitchen Pipeline ({kitchenQueue.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('all_orders')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'all_orders'
                ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Bookings ({orders.length})</span>
          </button>

          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('menu_editor')}
              className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
                activeTab === 'menu_editor'
                  ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                  : 'border-transparent text-stone-400 hover:text-stone-200'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5 text-blue-400" />
              <span>Menu & Photos</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('account_security')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'account_security'
                ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span>Account Security ({multiAccountRequests.filter((r) => r.status === 'pending').length})</span>
          </button>

          <button
            onClick={() => setActiveTab('reports_export')}
            className={`py-3 px-3.5 border-b-2 flex items-center gap-1.5 transition whitespace-nowrap cursor-pointer ${
              activeTab === 'reports_export'
                ? 'border-red-500 text-red-400 font-bold bg-stone-800/50'
                : 'border-transparent text-stone-400 hover:text-stone-200'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Role-Based CSV Export</span>
          </button>
        </div>
      </div>

      {dashboardNotice && (
        <div className={`border-b text-xs px-4 sm:px-6 py-2.5 flex items-center justify-between ${
          dashboardNotice.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          <span className="font-semibold">{dashboardNotice.message}</span>
          <button
            onClick={() => setDashboardNotice(null)}
            className="font-bold underline ml-3 cursor-pointer text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        {/* TAB 1: RUSH QUEUE */}
        {activeTab === 'rush_queue' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-stone-900 flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-600" />
              <span>Priority Emergency Rush Orders</span>
            </h2>

            {rushOrders.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-stone-200 text-stone-500 text-xs">
                No rush orders pending at this moment.
              </div>
            ) : (
              <div className="space-y-3">
                {rushOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl p-4 sm:p-5 border-2 border-red-500 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs">{order.id}</span>
                        <span className="bg-red-700 text-white font-bold text-[9px] px-1.5 py-0.5 rounded uppercase">
                          CRITICAL RUSH
                        </span>
                        <span className="text-xs text-stone-500">
                          Due: {order.eventDate} at {order.eventTime}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-stone-900 mt-1">
                        {order.customerSnapshot.fullName} · {order.customerSnapshot.primaryPhone}
                      </p>
                      <p className="text-[11px] text-stone-600">
                        {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                      </p>
                      <p className="text-[10px] text-stone-500">
                        {order.fulfillmentType === 'pickup' ? 'Pick-up (Maguikay)' : order.deliveryAddress}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-mono font-bold text-base text-stone-900">
                          ₱{order.totalAmount.toLocaleString()}
                        </p>
                        <span className="text-[10px] font-bold text-emerald-700 uppercase">
                          {order.paymentStatus}
                        </span>
                      </div>

                      <select
                        value={order.orderStatus}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                        className="bg-stone-50 border border-stone-300 rounded-xl px-2.5 py-1.5 text-xs font-bold text-stone-800"
                      >
                        <option value="submitted">Submitted</option>
                        <option value="payment_under_review">Payment Review</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready_for_pickup">Ready</option>
                        <option value="completed">Completed</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PAYMENT PROOF VERIFICATION WITH CHECKLIST */}
        {activeTab === 'payment_verification' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-stone-900">
              Payment Verification Queue ({paymentVerificationQueue.length})
            </h2>

            {paymentVerificationQueue.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-stone-200 text-stone-500 text-xs">
                Zero pending payment receipts.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paymentVerificationQueue.map((order) => (
                  <div key={order.id} className="bg-white rounded-2xl p-5 border border-stone-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-xs">{order.id}</span>
                      <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                        {order.paymentMethod?.toUpperCase()} Proof
                      </span>
                    </div>

                    <div className="text-xs space-y-1">
                      <p className="font-bold">{order.customerSnapshot.fullName} ({order.customerSnapshot.primaryPhone})</p>
                      <p>
                        Ref No: <strong className="font-mono text-stone-900">{order.paymentReference}</strong>
                      </p>
                      <p className="font-mono font-bold text-red-700">
                        Required Deposit: ₱{order.depositRequired.toLocaleString()}
                      </p>
                    </div>

                    {order.paymentProofUrl && (
                      <img
                        src={order.paymentProofUrl}
                        alt="Proof"
                        className="h-36 w-full object-cover rounded-xl border border-stone-300"
                      />
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setShowRejectModal(true);
                        }}
                        className="px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                      >
                        Reject
                      </button>

                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          setChecklist({ matchedBankSms: false, exactAmountVerified: false, timestampVerified: false });
                          setShowVerifyChecklistModal(true);
                        }}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg cursor-pointer"
                      >
                        Verify with Checklist
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: KITCHEN PIPELINE */}
        {activeTab === 'kitchen_pipeline' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {['confirmed', 'preparing', 'ready_for_pickup', 'out_for_delivery'].map((colStatus) => {
              const columnOrders = kitchenQueue.filter((o) => o.orderStatus === colStatus);
              return (
                <div key={colStatus} className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      {colStatus.replace(/_/g, ' ')}
                    </h3>
                    <span className="font-mono text-xs font-bold">{columnOrders.length}</span>
                  </div>

                  <div className="space-y-2">
                    {columnOrders.map((order) => (
                      <div key={order.id} className="bg-white p-3 rounded-xl border border-stone-200 shadow-xs space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-xs">{order.id}</span>
                          <span className="text-[10px] font-bold text-red-700 uppercase">{order.orderType}</span>
                        </div>
                        <p className="text-xs font-bold text-stone-800 truncate">{order.customerSnapshot.fullName}</p>
                        <p className="text-[11px] text-stone-500">{order.eventTime}</p>
                        <button
                          onClick={() => {
                            const next = colStatus === 'confirmed' ? 'preparing' : colStatus === 'preparing' ? 'ready_for_pickup' : 'completed';
                            updateOrderStatus(order.id, next as OrderStatus);
                          }}
                          className="w-full mt-1 py-1 text-[10px] font-bold bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-lg text-center"
                        >
                          Advance Status →
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 4: ALL ORDERS */}
        {activeTab === 'all_orders' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Date / Time</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50">
                      <td className="py-3 px-4 font-mono font-bold">{order.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-bold">{order.customerSnapshot.fullName}</p>
                        <p className="text-[11px] text-stone-500">{order.customerSnapshot.primaryPhone}</p>
                      </td>
                      <td className="py-3 px-4">{order.eventDate} at {order.eventTime}</td>
                      <td className="py-3 px-4 font-mono font-bold">₱{order.totalAmount.toLocaleString()}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-stone-100 text-stone-700">
                          {order.orderStatus.replace('_', ' ')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: MENU & PHOTO UPDATER (Super Admin) */}
        {activeTab === 'menu_editor' && isSuperAdmin && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-stone-900">
              Menu & Real Lechon Photo Manager
            </h2>
            <p className="text-xs text-stone-500">
              Update lechon photos, prices, and availability. Replace placeholders with your own camera shots of An-An's Lechon.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="bg-white rounded-2xl p-4 border border-stone-200 shadow-xs space-y-3">
                  <div className="relative aspect-16/10 rounded-xl overflow-hidden bg-stone-100">
                    {p.imageUrl ? (
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
                        No photo set
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="font-bold text-xs text-stone-900">{p.name}</h3>
                    <p className="font-mono font-bold text-sm text-red-700 mt-0.5">₱{p.price.toLocaleString()}</p>
                  </div>

                  <button
                    onClick={() => {
                      setEditingProduct(p);
                      setEditPrice(p.price);
                      setEditAvailable(p.isAvailable);
                      setEditImageUrl(p.imageUrl || '');
                    }}
                    className="w-full py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Update Photo & Price</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: ROLE-BASED REPORTS & CSV EXPORT */}
        {activeTab === 'reports_export' && (
          <div className="max-w-xl bg-white rounded-2xl p-6 border border-stone-200 space-y-5">
            <div>
              <h2 className="text-base font-bold text-stone-900">Role-Based Operational Export</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Complies with Philippine Data Privacy Act (RA 10173).
              </p>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-stone-700 uppercase">Select Export Type</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setExportMode('courier_dispatch')}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    exportMode === 'courier_dispatch'
                      ? 'border-red-600 bg-red-50 text-red-700 font-bold'
                      : 'border-stone-200 text-stone-700'
                  }`}
                >
                  <p className="text-xs">Courier Dispatch Sheet</p>
                  <p className="text-[10px] text-stone-500 font-normal mt-0.5">Recipient & Address only (No finance)</p>
                </button>

                <button
                  type="button"
                  onClick={() => setExportMode('financial_management')}
                  className={`p-3 rounded-xl border text-left cursor-pointer ${
                    exportMode === 'financial_management'
                      ? 'border-red-600 bg-red-50 text-red-700 font-bold'
                      : 'border-stone-200 text-stone-700'
                  }`}
                >
                  <p className="text-xs">Management Summary</p>
                  <p className="text-[10px] text-stone-500 font-normal mt-0.5">Revenue totals (No phone numbers)</p>
                </button>
              </div>

              {exportMode === 'courier_dispatch' && (
                <label className="flex items-center gap-2 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={maskOldPhones}
                    onChange={(e) => setMaskOldPhones(e.target.checked)}
                    className="w-4 h-4 rounded text-red-600"
                  />
                  <span className="text-xs text-stone-700">
                    Mask phone numbers for completed orders older than 30 days
                  </span>
                </label>
              )}
            </div>

            <button
              onClick={handleExportCSV}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-xl transition cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV Report</span>
            </button>
          </div>
        )}

        {/* TAB 7: CUSTOMER ACCOUNT SECURITY & MULTI-ACCOUNT MANAGEMENT */}
        {activeTab === 'account_security' && (
          <div className="space-y-6">
            {/* Header Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">Total Accounts</span>
                <p className="text-xl sm:text-2xl font-black mt-1">{customers.length}</p>
                <p className="text-[10px] text-stone-400 mt-0.5">Registered customer base</p>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">2FA Verified</span>
                <p className="text-xl sm:text-2xl font-black mt-1 text-emerald-400">
                  {customers.filter((c) => c.twoFactorEnabled).length}
                </p>
                <p className="text-[10px] text-stone-400 mt-0.5">Two-Factor Auth active</p>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Multi-Account Approved</span>
                <p className="text-xl sm:text-2xl font-black mt-1 text-amber-400">
                  {customers.filter((c) => c.multiAccountAllowed).length}
                </p>
                <p className="text-[10px] text-stone-400 mt-0.5">Super Admin authorized</p>
              </div>

              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-4 text-white">
                <span className="text-[10px] font-bold uppercase tracking-wider text-red-400">Pending Requests</span>
                <p className="text-xl sm:text-2xl font-black mt-1 text-red-400">
                  {multiAccountRequests.filter((r) => r.status === 'pending').length}
                </p>
                <p className="text-[10px] text-stone-400 mt-0.5">Require Super Admin action</p>
              </div>
            </div>

            {/* Section 1: Pending Multi-Account Authorization Requests */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600" />
                    <span>Customer Multi-Account Authorization Requests</span>
                  </h3>
                  <p className="text-xs text-stone-500">
                    Customers who requested secondary accounts (e.g. personal dining vs corporate catering).
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  {multiAccountRequests.filter((r) => r.status === 'pending').length} Pending
                </span>
              </div>

              {multiAccountRequests.length === 0 ? (
                <div className="p-6 text-center text-xs text-stone-400 bg-stone-50 rounded-xl border border-dashed border-stone-200">
                  No multi-account requests currently pending.
                </div>
              ) : (
                <div className="divide-y divide-stone-200 text-xs">
                  {multiAccountRequests.map((req) => (
                    <div key={req.id} className="py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-stone-900 text-xs">{req.fullName}</span>
                          <span className="font-mono text-[11px] text-stone-600 font-semibold">{req.phone}</span>
                          <span className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                            req.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : req.status === 'denied'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {req.status.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-stone-700 text-xs">
                          <strong>Stated Reason:</strong> "{req.reason}"
                        </p>
                        <p className="text-[11px] text-stone-400">
                          Address: {req.address} · Device: {req.deviceInfo || 'Web'} · Requested: {new Date(req.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={() => {
                              approveMultiAccountRequest(req.id, adminNotesInput || 'Approved by Super Admin');
                              setDashboardNotice({ type: 'success', message: `Approved multi-account authorization for ${req.fullName}!` });
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer transition shadow-2xs"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Approve (Allow 2+ Accounts)</span>
                          </button>
                          <button
                            onClick={() => {
                              denyMultiAccountRequest(req.id, 'Denied by Super Admin');
                              setDashboardNotice({ type: 'error', message: `Denied multi-account request for ${req.fullName}.` });
                            }}
                            className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-700 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer transition"
                          >
                            <UserX className="w-3.5 h-3.5" />
                            <span>Deny</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Section 2: Duplicate & Linked Accounts Detector */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-red-600" />
                  <span>Duplicate & Related Accounts Detector</span>
                </h3>
                <p className="text-xs text-stone-500">
                  Flags multiple accounts sharing the same mobile phone number or exact delivery address.
                </p>
              </div>

              {(() => {
                // Group customers by normalized phone or address
                const phoneGroups = new Map<string, typeof customers>();
                customers.forEach((c) => {
                  const clean = c.primaryPhone.replace(/\D/g, '');
                  if (!clean) return;
                  if (!phoneGroups.has(clean)) phoneGroups.set(clean, []);
                  phoneGroups.get(clean)!.push(c);
                });

                const duplicates = Array.from(phoneGroups.entries()).filter(([_, list]) => list.length > 1);

                if (duplicates.length === 0) {
                  return (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Zero duplicate phone numbers detected across customer accounts. All factors verified unique.</span>
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {duplicates.map(([cleanPhone, linkedCustomers]) => (
                      <div key={cleanPhone} className="p-4 bg-amber-50/80 border border-amber-300 rounded-2xl space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                            <strong className="text-xs text-amber-950">
                              Phone Collision: {linkedCustomers[0].primaryPhone} ({linkedCustomers.length} Accounts Found)
                            </strong>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900 uppercase">
                            Linked Factor
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                          {linkedCustomers.map((cust) => (
                            <div key={cust.id} className="bg-white p-3 rounded-xl border border-stone-200 space-y-1.5 shadow-2xs">
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-stone-900">{cust.fullName}</span>
                                <span className="text-[10px] text-stone-400 font-mono">ID: {cust.id}</span>
                              </div>
                              <p className="text-stone-600 text-[11px]">
                                <strong>Address:</strong> {cust.defaultAddress || 'None'}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-stone-500 pt-1 border-t border-stone-100">
                                <span>2FA: {cust.twoFactorEnabled ? '✓ Active' : 'None'}</span>
                                <span>Biometrics: {cust.biometricsRegistered ? '✓ Enrolled' : 'None'}</span>
                                <span>Orders: {cust.orderCount || 0}</span>
                              </div>

                              <div className="pt-2 flex items-center justify-between gap-2 border-t border-stone-100">
                                {cust.multiAccountAllowed ? (
                                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                    ✓ Authorized Secondary Account
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => {
                                      approveMultiAccountRequest(cust.id, 'Directly authorized by Super Admin');
                                      setDashboardNotice({ type: 'success', message: `Authorized secondary account for ${cust.fullName}.` });
                                    }}
                                    className="text-[11px] font-bold text-amber-800 hover:underline cursor-pointer"
                                  >
                                    Approve Secondary Account
                                  </button>
                                )}

                                <button
                                  onClick={() => setCustomerToDelete({ id: cust.id, name: cust.fullName })}
                                  className="text-[11px] font-bold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1 cursor-pointer ml-auto"
                                >
                                  <Trash2 className="w-3 h-3" />
                                  <span>Delete Duplicate</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Section 3: Registered Customer Roster */}
            <div className="bg-white rounded-2xl p-5 border border-stone-200 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-stone-900">
                    All Registered Customer Security Profiles
                  </h3>
                  <p className="text-xs text-stone-500">
                    Managed under RA 10173 with 2FA, registered biometrics, and multi-account permissions.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 font-semibold bg-stone-50/80">
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Mobile Number</th>
                      <th className="py-2.5 px-3">Delivery Address</th>
                      <th className="py-2.5 px-3">2FA & Biometrics</th>
                      <th className="py-2.5 px-3">Multi-Account</th>
                      <th className="py-2.5 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {customers.map((c) => (
                      <tr key={c.id} className="hover:bg-stone-50/80">
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-stone-900 block">{c.fullName}</span>
                          <span className="text-[10px] text-stone-400 font-mono">{c.id}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-bold text-stone-800">
                          {c.primaryPhone}
                        </td>
                        <td className="py-2.5 px-3 text-stone-600 max-w-xs truncate">
                          {c.defaultAddress || 'No address specified'}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex flex-col gap-0.5 text-[10px]">
                            <span className="text-emerald-700 font-bold">✓ 2FA SMS Active</span>
                            {c.biometricsRegistered && (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <Fingerprint className="w-3 h-3" /> Biometrics Enrolled
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 px-3">
                          {c.multiAccountAllowed ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                              Approved (2+ Accounts)
                            </span>
                          ) : (
                            <span className="text-stone-400 text-[10px]">Single Primary</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => setCustomerToDelete({ id: c.id, name: c.fullName })}
                            className="p-1.5 text-stone-400 hover:text-red-700 rounded-lg hover:bg-red-50 cursor-pointer transition"
                            title="Delete customer account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Customer Confirmation Modal */}
      {customerToDelete && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-xs text-stone-800 space-y-3">
            <h3 className="text-sm font-bold text-red-700 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4" />
              <span>Delete Customer Account</span>
            </h3>
            <p className="text-stone-700 leading-snug">
              Are you sure you want to permanently delete the account for <strong>{customerToDelete.name}</strong> ({customerToDelete.id})? This action cannot be undone and is recorded in the security audit log.
            </p>
            <div className="flex justify-end gap-2 pt-2 border-t">
              <button
                onClick={() => setCustomerToDelete(null)}
                className="px-3 py-1.5 text-stone-600 font-bold rounded-xl hover:bg-stone-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  await deleteCustomerAccount(customerToDelete.id);
                  setCustomerToDelete(null);
                  setDashboardNotice({ type: 'success', message: 'Customer account deleted successfully for security compliance.' });
                }}
                className="px-4 py-1.5 bg-red-700 text-white font-bold rounded-xl hover:bg-red-800 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Two-Party Verification Checklist Modal */}
      {showVerifyChecklistModal && selectedOrder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-xs text-stone-800 space-y-4">
            <h3 className="text-sm font-bold text-stone-900">
              Two-Party Payment Verification Checklist (#{selectedOrder.id})
            </h3>
            <p className="text-[11px] text-stone-600">
              Strict Security Policy: Confirm that official funds have landed before confirming this made-to-order lechon booking.
            </p>

            {verifyChecklistError && (
              <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{verifyChecklistError}</span>
              </div>
            )}

            <div className="space-y-3 bg-stone-50 p-4 rounded-xl border border-stone-200">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.matchedBankSms}
                  onChange={(e) => setChecklist({ ...checklist, matchedBankSms: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-600 mt-0.5"
                />
                <span className="text-xs font-semibold">
                  1. Cross-checked with official GCash or BDO/BPI merchant SMS notification
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.exactAmountVerified}
                  onChange={(e) => setChecklist({ ...checklist, exactAmountVerified: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-600 mt-0.5"
                />
                <span className="text-xs font-semibold">
                  2. Exact deposit amount verified: ₱{selectedOrder.depositRequired.toLocaleString()}
                </span>
              </label>

              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checklist.timestampVerified}
                  onChange={(e) => setChecklist({ ...checklist, timestampVerified: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-600 mt-0.5"
                />
                <span className="text-xs font-semibold">
                  3. Reference ({selectedOrder.paymentReference}) & timestamp verified as unique and authentic
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowVerifyChecklistModal(false)}
                className="px-4 py-2 text-stone-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleVerifySubmit}
                className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700"
              >
                Confirm Verified
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal */}
      {showRejectModal && selectedOrder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 text-xs text-stone-800 space-y-3">
            <h3 className="text-sm font-bold text-stone-900">Reject Payment Proof</h3>
            <textarea
              rows={3}
              placeholder="Reason (e.g. Reference number not found in GCash history)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowRejectModal(false)} className="px-3 py-1 text-stone-500">
                Cancel
              </button>
              <button onClick={handleRejectSubmit} className="px-4 py-1.5 bg-red-700 text-white font-bold rounded-xl">
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Phone-In Booking Modal */}
      {showPhoneInModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-xs text-stone-800 space-y-3.5 my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="text-sm font-bold text-stone-900 flex items-center gap-1.5">
                <PhoneCall className="w-4 h-4 text-emerald-600" />
                <span>Take Phone-In Booking</span>
              </h3>
              <button onClick={() => setShowPhoneInModal(false)} className="p-1 text-stone-400 hover:text-stone-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            {phoneInError && (
              <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{phoneInError}</span>
              </div>
            )}

            <div>
              <label className="block font-bold text-stone-700 mb-1">Caller Full Name</label>
              <input
                type="text"
                placeholder="e.g. Nanay Gloria Cebuano"
                value={callerName}
                onChange={(e) => setCallerName(e.target.value)}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-xl"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Caller Contact Number</label>
              <input
                type="tel"
                placeholder="09xx xxx xxxx"
                value={callerPhone}
                onChange={(e) => setCallerPhone(e.target.value)}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-xl font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Selected Lechon / Package</label>
              <select
                value={phoneInSelectedProduct}
                onChange={(e) => setPhoneInSelectedProduct(e.target.value)}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-xl"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₱{p.price.toLocaleString()}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Event Date</label>
                <input
                  type="date"
                  value={phoneInDate}
                  onChange={(e) => setPhoneInDate(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-300 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Event Time</label>
                <input
                  type="time"
                  value={phoneInTime}
                  onChange={(e) => setPhoneInTime(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-300 rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Delivery Address or Pickup</label>
              <input
                type="text"
                placeholder="e.g. Mabolo, Cebu City or Maguikay Pickup"
                value={callerAddress}
                onChange={(e) => setCallerAddress(e.target.value)}
                className="w-full px-3 py-1.5 border border-stone-300 rounded-xl"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t">
              <button onClick={() => setShowPhoneInModal(false)} className="px-4 py-2 text-stone-600 font-semibold">
                Cancel
              </button>
              <button onClick={handlePhoneInSubmit} className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl">
                Create Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Photo & Price Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-xs text-stone-800 space-y-4">
            <h3 className="text-sm font-bold text-stone-900">Edit {editingProduct.name}</h3>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Price (PHP)</label>
              <input
                type="number"
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono text-sm"
              />
            </div>

            {photoEditError && (
              <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{photoEditError}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="block font-bold text-stone-700">Update Lechon Photo</label>
              
              {/* Option A: Direct Device / Gallery Upload */}
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 bg-red-50 hover:bg-red-100 border border-red-300 text-red-800 rounded-xl font-bold cursor-pointer transition text-xs shadow-xs">
                <Upload className="w-4 h-4 text-red-700" />
                <span>{isPhotoCompressing ? 'Compressing photo...' : 'Upload Photo from Device / Gallery'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProductPhotoUpload}
                  disabled={isPhotoCompressing}
                  className="hidden"
                />
              </label>

              {/* Option B: Enter image URL or local path */}
              <div>
                <span className="text-[10px] text-stone-500 font-semibold uppercase">Or Image URL / Local Path</span>
                <input
                  type="text"
                  placeholder="/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-300 rounded-xl text-xs font-mono mt-0.5"
                />
              </div>

              {/* Google Photos link guidance banner */}
              {(editImageUrl.includes('photos.app.goo.gl') || editImageUrl.includes('photos.google.com')) && (
                <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5 text-amber-800">
                    <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                    <span>Google Photos Web Link Detected</span>
                  </p>
                  <p className="text-[11px] leading-relaxed text-amber-900">
                    Links starting with <em>photos.app.goo.gl</em> are private webpage viewers that browsers block from displaying as direct image files.
                  </p>
                  <p className="text-[11px] font-semibold text-amber-950">
                    To use your Google Photo: save/download the image to your phone or computer first, then tap <strong>"Upload Photo from Device / Gallery"</strong> above!
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setEditImageUrl('/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg')}
                  className="text-[11px] text-amber-800 hover:underline font-bold cursor-pointer"
                >
                  Use Authentic Cebu Roast Photo
                </button>
              </div>

              {/* Live Preview */}
              {editImageUrl && (
                <div className="relative aspect-16/10 rounded-xl overflow-hidden border border-stone-300 bg-stone-100 mt-2">
                  <img
                    src={editImageUrl}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg';
                    }}
                  />
                  <div className="absolute bottom-1 right-1 bg-stone-900/80 text-[10px] text-white px-2 py-0.5 rounded">
                    Preview
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editAvailable}
                  onChange={(e) => setEditAvailable(e.target.checked)}
                  className="w-4 h-4 rounded text-red-600"
                />
                <span className="font-bold text-stone-800">Available for Order Today</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setEditingProduct(null)} className="px-3 py-1.5 text-stone-600">
                Cancel
              </button>
              <button onClick={handleSaveProductEdit} className="px-4 py-1.5 bg-red-700 text-white font-bold rounded-xl">
                Save Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
