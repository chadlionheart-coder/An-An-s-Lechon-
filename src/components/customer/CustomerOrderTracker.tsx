import React, { useState } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Order, OrderStatus } from '../../types';
import { OrderTrackingMap } from './OrderTrackingMap';
import {
  X,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  FileText,
  Upload,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';

interface CustomerOrderTrackerProps {
  isOpen: boolean;
  onClose: () => void;
  selectedOrderId?: string | null;
}

const MILESTONES: { status: OrderStatus; label: string }[] = [
  { status: 'submitted', label: 'Order Submitted' },
  { status: 'awaiting_payment', label: 'Awaiting Payment' },
  { status: 'payment_under_review', label: 'Verifying Payment' },
  { status: 'confirmed', label: 'Booking Confirmed' },
  { status: 'preparing', label: 'Roasting in Kitchen' },
  { status: 'ready_for_pickup', label: 'Ready / Dispatched' },
  { status: 'completed', label: 'Completed' },
];

export const CustomerOrderTracker: React.FC<CustomerOrderTrackerProps> = ({
  isOpen,
  onClose,
  selectedOrderId,
}) => {
  const { orders, activeCustomerOrders, submitPaymentProof, requestCancellation, submitSupportClaim } = useOrders();
  const displayOrders = activeCustomerOrders && activeCustomerOrders.length > 0 ? activeCustomerOrders : orders;

  const [activeTabOrderId, setActiveTabOrderId] = useState<string | null>(
    selectedOrderId || displayOrders[0]?.id || null
  );

  const [trackerNotice, setTrackerNotice] = useState<string | null>(null);

  // Modals for Cancellation and Defect Claim
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimCategory, setClaimCategory] = useState<'order_defect_claim' | 'delivery_delay' | 'payment_issue'>('order_defect_claim');
  const [claimDescription, setClaimDescription] = useState('');
  const [claimProofUrl, setClaimProofUrl] = useState('');

  // Proof Replace
  const [showProofUpload, setShowProofUpload] = useState(false);
  const [newRefNo, setNewRefNo] = useState('');
  const [newProofUrl, setNewProofUrl] = useState(
    '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg'
  );

  if (!isOpen) return null;

  const currentOrder =
    displayOrders.find((o) => o.id === (selectedOrderId || activeTabOrderId)) ||
    displayOrders[0] ||
    null;

  const getMilestoneIndex = (status?: OrderStatus) => {
    switch (status) {
      case 'submitted':
        return 0;
      case 'awaiting_payment':
        return 1;
      case 'payment_under_review':
        return 2;
      case 'confirmed':
        return 3;
      case 'preparing':
        return 4;
      case 'ready_for_pickup':
      case 'out_for_delivery':
      case 'delivered':
        return 5;
      case 'completed':
        return 6;
      default:
        return 0;
    }
  };

  const handleCancelSubmit = async () => {
    if (!currentOrder || !cancelReason.trim()) {
      setTrackerNotice('Please state your reason for requesting cancellation or rescheduling.');
      return;
    }
    await requestCancellation(currentOrder.id, cancelReason);
    setShowCancelModal(false);
    setCancelReason('');
    setTrackerNotice('Cancellation request submitted. Operations will review within business hours.');
  };

  const handleClaimSubmit = async () => {
    if (!currentOrder || !claimDescription.trim()) {
      setTrackerNotice('Please describe the issue in detail.');
      return;
    }
    await submitSupportClaim(currentOrder.id, claimCategory, claimDescription, claimProofUrl);
    setShowClaimModal(false);
    setClaimDescription('');
    setTrackerNotice('Your claim has been submitted to the Operations Manager under RA 11967 redress procedure.');
  };

  const handleProofSubmit = async () => {
    if (!currentOrder || !newRefNo.trim()) {
      setTrackerNotice('Please enter your transaction reference number.');
      return;
    }
    await submitPaymentProof(currentOrder.id, currentOrder.paymentMethod || 'gcash', newRefNo, newProofUrl);
    setShowProofUpload(false);
    setNewRefNo('');
    setTrackerNotice('Payment proof updated and re-submitted for staff verification.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-3xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              Customer Order Dashboard
            </span>
            <h2 className="text-base sm:text-lg font-bold">Track Your Lechon Order</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {trackerNotice && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-xs text-amber-900 flex items-center justify-between">
            <span>{trackerNotice}</span>
            <button
              onClick={() => setTrackerNotice(null)}
              className="text-amber-700 hover:text-amber-900 font-bold ml-2 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {displayOrders.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Clock className="w-12 h-12 text-stone-300 mx-auto" />
            <h3 className="text-base font-bold text-stone-800">No active orders found</h3>
            <p className="text-xs text-stone-500 max-w-sm mx-auto">
              You haven't placed an order yet. Select from our whole lechons and packages to place a booking!
            </p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Left Sidebar: Order Selector */}
            <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-stone-200 bg-stone-50 p-3 space-y-2 overflow-y-auto shrink-0 max-h-48 md:max-h-none">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-2 py-1">
                Your Orders ({displayOrders.length})
              </p>
              {displayOrders.map((order) => {
                const isSelected = (currentOrder?.id || activeTabOrderId) === order.id;
                return (
                  <button
                    key={order.id}
                    onClick={() => setActiveTabOrderId(order.id)}
                    className={`w-full text-left p-3 rounded-xl transition cursor-pointer border ${
                      isSelected
                        ? 'bg-white border-red-600 shadow-xs'
                        : 'bg-transparent border-transparent hover:bg-stone-100 text-stone-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-stone-900">{order.id}</span>
                      <span className="text-[10px] font-bold uppercase text-red-700">
                        {order.orderType}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1 truncate">
                      {order.items.map((i) => `${i.name} (${i.quantity})`).join(', ')}
                    </p>
                    <p className="text-[10px] font-mono text-stone-400 mt-1">
                      Event: {order.eventDate} · {order.eventTime}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Pane: Detailed Order View */}
            {currentOrder && (
              <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-stone-800">
                {/* Milestone Progress Bar */}
                <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-xs uppercase tracking-wider text-stone-500">
                      Roasting & Dispatch Status
                    </span>
                    <span className="font-bold text-xs text-red-700 uppercase bg-red-100 px-2 py-0.5 rounded">
                      {currentOrder.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </div>

                  {/* Horizontal Milestone Tracker */}
                  <div className="relative flex items-center justify-between pt-2 pb-1">
                    <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-stone-200 z-0" />
                    {MILESTONES.map((step, idx) => {
                      const currentIdx = getMilestoneIndex(currentOrder.orderStatus);
                      const isCompleted = idx <= currentIdx;
                      return (
                        <div key={idx} className="relative z-10 flex flex-col items-center">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                              isCompleted
                                ? 'bg-red-700 text-white ring-4 ring-red-100'
                                : 'bg-stone-200 text-stone-500'
                            }`}
                          >
                            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : idx + 1}
                          </div>
                          <span className="text-[9px] font-semibold text-stone-600 mt-1 text-center max-w-[60px] hidden sm:block">
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live Google Maps Order Tracking (Cebu Pit, Destination & Live Courier Marker) */}
                <OrderTrackingMap order={currentOrder} />

                {/* Financial / Deposit Status Summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-stone-50 p-4 rounded-2xl border border-stone-200 text-center">
                  <div>
                    <span className="text-[10px] text-stone-400 font-bold uppercase">Total Order</span>
                    <p className="font-mono text-sm font-bold text-stone-900 mt-0.5">
                      ₱{currentOrder.totalAmount.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 font-bold uppercase">Required Deposit</span>
                    <p className="font-mono text-sm font-bold text-amber-700 mt-0.5">
                      ₱{currentOrder.depositRequired.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 font-bold uppercase">Amount Paid</span>
                    <p className="font-mono text-sm font-bold text-emerald-700 mt-0.5">
                      ₱{currentOrder.amountPaid.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-stone-400 font-bold uppercase">Balance Due</span>
                    <p className="font-mono text-sm font-bold text-red-700 mt-0.5">
                      ₱{currentOrder.balanceDue.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Schedule & Fulfillment Details */}
                <div className="space-y-2 border-t border-stone-200 pt-4">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-stone-400" />
                    <span>
                      Target Delivery / Pick-up:{' '}
                      <strong>
                        {currentOrder.eventDate} at {currentOrder.eventTime}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-stone-400" />
                    <span>
                      {currentOrder.fulfillmentType === 'pickup'
                        ? 'Pick-up Point: FBS Compound, Admacor, Maguikay, Mandaue City'
                        : `Delivery Address: ${currentOrder.deliveryAddress} (${currentOrder.deliveryLandmark || 'No landmark'})`}
                    </span>
                  </div>
                  {currentOrder.paymentReference && (
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-stone-400" />
                      <span>
                        Payment Reference:{' '}
                        <strong className="font-mono">{currentOrder.paymentReference}</strong> (
                        {currentOrder.paymentMethod?.toUpperCase()})
                      </span>
                    </div>
                  )}
                </div>

                {/* Proof Screenshot Viewer if attached */}
                {currentOrder.paymentProofUrl && (
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-stone-700">Uploaded Payment Proof:</span>
                      {currentOrder.paymentStatus !== 'fully_paid' && (
                        <button
                          onClick={() => setShowProofUpload(true)}
                          className="text-[11px] font-bold text-red-700 hover:underline cursor-pointer"
                        >
                          Update / Replace Screenshot
                        </button>
                      )}
                    </div>
                    <img
                      src={currentOrder.paymentProofUrl}
                      alt="Proof"
                      className="h-32 rounded-lg object-cover border border-stone-300 shadow-xs"
                    />
                  </div>
                )}

                {/* Replace Proof Form inline if open */}
                {showProofUpload && (
                  <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 space-y-3">
                    <h4 className="font-bold text-xs text-amber-900">Replace Payment Screenshot</h4>
                    <input
                      type="text"
                      placeholder="New Transaction Reference Number"
                      value={newRefNo}
                      onChange={(e) => setNewRefNo(e.target.value)}
                      className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setShowProofUpload(false)}
                        className="px-3 py-1.5 text-xs text-stone-600 hover:text-stone-900"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleProofSubmit}
                        className="px-4 py-1.5 bg-red-700 text-white rounded-lg text-xs font-bold hover:bg-red-800"
                      >
                        Submit Replacement
                      </button>
                    </div>
                  </div>
                )}

                {/* Operational Actions: Cancellation and Defect Claim */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-stone-200">
                  <button
                    onClick={() => setShowCancelModal(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-stone-600 hover:text-red-700 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Request Cancellation / Reschedule</span>
                  </button>

                  <button
                    onClick={() => setShowClaimModal(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-xl cursor-pointer transition"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    <span>File 30-Min Quality Claim (RA 11967)</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cancellation Request Modal */}
      {showCancelModal && currentOrder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-xs text-stone-800 space-y-4">
            <h3 className="text-sm font-bold text-stone-900">Request Cancellation / Rescheduling</h3>
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
              <strong>Notice under RA 11967:</strong>
              <br />
              Cancellations requested $\gt 48$ hours before dispatch incur a 60% administrative fee. If roasted food preparation has commenced within 48 hours, cancellations are prohibited by law.
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Reason for Request</label>
              <textarea
                rows={3}
                placeholder="Please state why you wish to cancel or rebook this order..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="px-4 py-2 text-stone-600 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleCancelSubmit}
                className="px-5 py-2 bg-red-700 text-white font-bold rounded-xl hover:bg-red-800"
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post-Delivery 30-Min Defect Claim Modal */}
      {showClaimModal && currentOrder && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-xs text-stone-800 space-y-4">
            <h3 className="text-sm font-bold text-stone-900">File Post-Delivery Quality Claim</h3>
            <p className="text-[11px] text-stone-600">
              Under RA 11967 Section 20, issues (spoilage, non-conforming items) must be reported within <strong>30 minutes</strong> of delivery. Original unconsumed food items may be retrieved at no cost for inspection.
            </p>
            <div>
              <label className="block font-bold text-stone-700 mb-1">Issue Category</label>
              <select
                value={claimCategory}
                onChange={(e) => setClaimCategory(e.target.value as any)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs"
              >
                <option value="order_defect_claim">Food Spoilage or Quality Defect</option>
                <option value="delivery_delay">Severe Delivery Delay / Cold Food</option>
                <option value="payment_issue">Wrong Items or Short Delivery</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-stone-700 mb-1">Detailed Description</label>
              <textarea
                rows={3}
                placeholder="Explain the defect or discrepancy..."
                value={claimDescription}
                onChange={(e) => setClaimDescription(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowClaimModal(false)}
                className="px-4 py-2 text-stone-600 font-semibold"
              >
                Close
              </button>
              <button
                onClick={handleClaimSubmit}
                className="px-5 py-2 bg-red-700 text-white font-bold rounded-xl hover:bg-red-800"
              >
                Submit Claim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
