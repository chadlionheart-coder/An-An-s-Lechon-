import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { OrderType, FulfillmentType, RecipientInfo, PaymentMethod, Product, OrderItem } from '../../types';
import { CEBU_DELIVERY_ZONES, BUSINESS_INFO } from '../../services/seedData';
import { compressReceiptImage, CompressionResult } from '../../utils/imageCompressor';
import {
  X,
  Clock,
  MapPin,
  ShieldCheck,
  AlertTriangle,
  Upload,
  CheckCircle2,
  FileText,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Plus,
  Minus,
  Banknote,
  Smartphone,
  Landmark,
  ShoppingBag,
} from 'lucide-react';

interface OrderWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProduct?: Product | null;
  onOrderSuccess: (orderId: string) => void;
}

export const OrderWizardModal: React.FC<OrderWizardModalProps> = ({
  isOpen,
  onClose,
  initialProduct,
  onOrderSuccess,
}) => {
  const { currentUser } = useAuth();
  const { cart, cartSubtotal, createOrder, submitPaymentProof, clearCart, checkReferenceNumberExists, products } = useOrders();

  // Wizard Steps: 1. Schedule -> 2. Review -> 3. Payment
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const modalBodyRef = React.useRef<HTMLDivElement>(null);

  // 1. Primary Product Selection (defaulting to initialProduct or whole lechon medium)
  const defaultBaseProduct = useMemo(() => {
    return initialProduct || (products && products.length > 1 ? products[1] : products?.[0] || null);
  }, [initialProduct, products]);

  const [primaryProduct, setPrimaryProduct] = useState<Product | null>(defaultBaseProduct);
  const [primaryQty, setPrimaryQty] = useState<number>(1);

  React.useEffect(() => {
    if (initialProduct) {
      setPrimaryProduct(initialProduct);
      setPrimaryQty(1);
    } else if (!primaryProduct && defaultBaseProduct) {
      setPrimaryProduct(defaultBaseProduct);
    }
  }, [initialProduct, defaultBaseProduct]);

  // 2. Add More Orders Dropdown & Checkbox State
  const [isAddMoreDropdownOpen, setIsAddMoreDropdownOpen] = useState(false);
  // Map of additional items: { [productId: string]: { checked: boolean; quantity: number } }
  const [additionalItemsMap, setAdditionalItemsMap] = useState<Record<string, { checked: boolean; quantity: number }>>({});

  // Toggle checkbox for additional items
  const handleToggleAdditionalItem = (product: Product) => {
    setAdditionalItemsMap((prev) => {
      const existing = prev[product.id];
      if (existing?.checked) {
        // Uncheck / remove
        return {
          ...prev,
          [product.id]: { checked: false, quantity: 0 },
        };
      } else {
        // Check / select with default qty 1
        return {
          ...prev,
          [product.id]: { checked: true, quantity: 1 },
        };
      }
    });
  };

  // Adjust quantity for additional items
  const handleUpdateAdditionalQty = (productId: string, delta: number) => {
    setAdditionalItemsMap((prev) => {
      const existing = prev[productId];
      if (!existing || !existing.checked) return prev;
      const newQty = existing.quantity + delta;
      if (newQty <= 0) {
        return {
          ...prev,
          [productId]: { checked: false, quantity: 0 },
        };
      }
      return {
        ...prev,
        [productId]: { checked: true, quantity: newQty },
      };
    });
  };

  // Compile full list of all order items
  const activeOrderItems = useMemo<OrderItem[]>(() => {
    // If cart has items from previous basket actions and no specific primary product was clicked
    if (cart.length > 0 && !initialProduct) {
      // Merge cart items with any newly checked additional items
      const itemsList: OrderItem[] = [...cart];
      Object.entries(additionalItemsMap).forEach(([prodId, state]) => {
        if (state.checked && state.quantity > 0) {
          const prod = products.find((p) => p.id === prodId);
          if (prod && !itemsList.some((i) => i.productId === prodId)) {
            itemsList.push({
              productId: prod.id,
              name: prod.name,
              price: prod.price,
              quantity: state.quantity,
              servings: prod.servings,
            });
          }
        }
      });
      return itemsList;
    }

    // Standard flow: primary product + checked additional products
    const itemsList: OrderItem[] = [];
    if (primaryProduct && primaryQty > 0) {
      itemsList.push({
        productId: primaryProduct.id,
        name: primaryProduct.name,
        price: primaryProduct.price,
        quantity: primaryQty,
        servings: primaryProduct.servings,
      });
    }

    Object.entries(additionalItemsMap).forEach(([prodId, state]) => {
      if (state.checked && state.quantity > 0 && (!primaryProduct || prodId !== primaryProduct.id)) {
        const prod = products.find((p) => p.id === prodId);
        if (prod) {
          itemsList.push({
            productId: prod.id,
            name: prod.name,
            price: prod.price,
            quantity: state.quantity,
            servings: prod.servings,
          });
        }
      }
    });

    return itemsList;
  }, [cart, initialProduct, primaryProduct, primaryQty, additionalItemsMap, products]);

  // Total of all orders calculations
  const totalItemsCount = useMemo(() => {
    return activeOrderItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [activeOrderItems]);

  const ordersSubtotal = useMemo(() => {
    return activeOrderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [activeOrderItems]);

  // Schedule & Urgency Fields
  const [orderType, setOrderType] = useState<OrderType>('reservation');
  const [eventDate, setEventDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [eventTime, setEventTime] = useState<string>('12:00');

  // Fulfillment & Destination (Metro Cebu Delivery folded into Step 1)
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('delivery');
  const [selectedZone, setSelectedZone] = useState<string>(CEBU_DELIVERY_ZONES[1].city);
  const [deliveryAddress, setDeliveryAddress] = useState<string>(currentUser?.defaultAddress || '');
  const [deliveryLandmark, setDeliveryLandmark] = useState<string>('');

  const [isOrderingForSelf, setIsOrderingForSelf] = useState(true);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');

  const [specialInstructions, setSpecialInstructions] = useState('');
  const [policyAccepted, setPolicyAccepted] = useState(false);

  // Financial calculations
  const currentZoneObj = CEBU_DELIVERY_ZONES.find((z) => z.city === selectedZone) || CEBU_DELIVERY_ZONES[0];
  const deliveryFee = fulfillmentType === 'pickup' ? 0 : currentZoneObj.baseFee;
  const grandTotalAmount = ordersSubtotal + deliveryFee;
  const depositRequired = orderType === 'rush' ? grandTotalAmount : Math.ceil(grandTotalAmount * 0.5);

  // Payment Selection: Cash in Person, GCash, Bank Transfers
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash_in_person');
  const [referenceNo, setReferenceNo] = useState('');
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string>('');
  const [uploadLater, setUploadLater] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<CompressionResult | null>(null);

  const [formError, setFormError] = useState<string | null>(null);

  if (!isOpen) return null;

  // Handle receipt photo upload with Canvas Compression
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);
    setIsCompressing(true);
    try {
      const result = await compressReceiptImage(file, 1200, 0.8);
      setCompressionInfo(result);
      setProofPreviewUrl(result.dataUrl);
    } catch {
      setFormError('Could not process photo. Please choose a standard JPG/PNG file.');
    } finally {
      setIsCompressing(false);
    }
  };

  // Step 1 Validation -> Proceed to Step 2 (Review)
  const handleProceedToReview = () => {
    setFormError(null);

    if (activeOrderItems.length === 0) {
      setFormError('Your order list is empty. Please select a whole lechon or package to proceed.');
      modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      setFormError('Please enter your complete delivery destination address in Metro Cebu.');
      modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (!isOrderingForSelf && (!recipientName.trim() || !recipientPhone.trim())) {
      setFormError('Please provide the recipient name and contact number.');
      modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setStep(2);
    modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 2 Validation -> Proceed to Step 3 (Payment)
  const handleProceedToPayment = () => {
    setFormError(null);

    if (!policyAccepted) {
      setFormError('Please agree to the Cancellation & Consumer Protection Terms under RA 11967.');
      modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setStep(3);
    modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 3: Complete Order & Payment in One Safe Transaction
  const handleFinalizeBooking = async () => {
    setFormError(null);

    // Validation for online payment methods
    if (paymentMethod !== 'cash_in_person') {
      if (!referenceNo.trim()) {
        setFormError('Please enter the transaction reference number from your GCash or Bank Transfer receipt.');
        modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (checkReferenceNumberExists(referenceNo.trim())) {
        setFormError(`The reference number "${referenceNo.trim()}" was already submitted on another order. Please provide your unique payment receipt.`);
        modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const recipientInfo: RecipientInfo = {
        isOrderingForSelf,
        recipientName: isOrderingForSelf ? undefined : recipientName,
        recipientPhone: isOrderingForSelf ? undefined : recipientPhone,
        deliveryAddress: isOrderingForSelf ? undefined : deliveryAddress,
        deliveryLandmark: isOrderingForSelf ? undefined : deliveryLandmark,
      };

      const finalAddress = fulfillmentType === 'pickup'
        ? BUSINESS_INFO.location
        : deliveryAddress;

      // 1. Create Order in Database
      const order = await createOrder({
        orderType,
        fulfillmentType,
        deliveryAddress: finalAddress,
        deliveryLandmark,
        deliveryFee,
        eventDate,
        eventTime,
        recipient: recipientInfo,
        policyAccepted: true,
        specialInstructions,
        items: activeOrderItems,
        customerSnapshot: {
          fullName: isOrderingForSelf ? (currentUser?.fullName || 'Valued Customer') : recipientName,
          primaryPhone: isOrderingForSelf ? (currentUser?.primaryPhone || '0917 123 4567') : recipientPhone,
        },
      });

      // 2. Submit Payment Details
      const refToSubmit = paymentMethod === 'cash_in_person'
        ? `CASH-${order.id.replace('AN-', '')}`
        : referenceNo.trim();

      const proofUrl = proofPreviewUrl || '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg';

      await submitPaymentProof(order.id, paymentMethod, refToSubmit, proofUrl);

      // 3. Clear Basket & Trigger Success
      clearCart();
      onOrderSuccess(order.id);
      onClose();
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error finalizing order. Please check inputs and retry.');
      modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              An-An’s Lechon Mandaue
            </span>
            <h2 className="text-base sm:text-lg font-bold">
              {step === 1 && 'Step 1: Schedule & Orders'}
              {step === 2 && 'Step 2: Review & RA 11967 Policy'}
              {step === 3 && 'Step 3: Payment Options & Downpayment'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Steps Indicator: Schedule -> Review -> Payment */}
        <div className="bg-stone-100 px-6 py-2.5 border-b border-stone-200 flex items-center justify-between text-xs font-semibold text-stone-600 shrink-0">
          <div className="flex items-center gap-1.5">
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                step >= 1 ? 'bg-red-700 text-white' : 'bg-stone-300 text-stone-700'
              }`}
            >
              1
            </span>
            <span className={step >= 1 ? 'text-red-700 font-bold' : ''}>Schedule</span>
          </div>

          <ChevronRight className="w-4 h-4 text-stone-400" />

          <div className="flex items-center gap-1.5">
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                step >= 2 ? 'bg-red-700 text-white' : 'bg-stone-300 text-stone-700'
              }`}
            >
              2
            </span>
            <span className={step >= 2 ? 'text-red-700 font-bold' : ''}>Review</span>
          </div>

          <ChevronRight className="w-4 h-4 text-stone-400" />

          <div className="flex items-center gap-1.5">
            <span
              className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                step === 3 ? 'bg-red-700 text-white' : 'bg-stone-300 text-stone-700'
              }`}
            >
              3
            </span>
            <span className={step === 3 ? 'text-red-700 font-bold' : ''}>Payment</span>
          </div>
        </div>

        {/* Modal Body */}
        <div ref={modalBodyRef} className="p-6 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm text-stone-800">
          {formError && (
            <div className="p-3.5 bg-red-50 border border-red-300 rounded-2xl text-red-700 text-xs flex items-start gap-2.5 animate-shake shadow-xs">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="block font-bold">Action Required:</strong>
                <span>{formError}</span>
              </div>
            </div>
          )}

          {/* STEP 1: SCHEDULE & ORDER ITEMS */}
          {step === 1 && (
            <div className="space-y-5">
              {/* Primary Product Selection */}
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  Select Base Whole Lechon or Package
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {products.slice(0, 6).map((prod) => {
                    const isSelected = primaryProduct?.id === prod.id;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          setPrimaryProduct(prod);
                          if (primaryQty === 0) setPrimaryQty(1);
                        }}
                        className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between ${
                          isSelected
                            ? 'border-red-600 bg-red-50/80 ring-2 ring-red-600/20 shadow-xs'
                            : 'border-stone-200 bg-white hover:bg-stone-50'
                        }`}
                      >
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-stone-900 text-xs truncate">{prod.name}</p>
                          <p className="text-[10px] text-stone-500 mt-0.5">{prod.servings || 'Authentic Charcoal Roast'}</p>
                        </div>
                        <span className="font-mono font-bold text-xs text-red-700 shrink-0">
                          ₱{prod.price.toLocaleString()}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* OPTIONS TO ADD MORE ORDERS: Dropdown of all products with Checkboxes */}
              <div className="border border-stone-200 rounded-2xl overflow-hidden bg-stone-50/60 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setIsAddMoreDropdownOpen(!isAddMoreDropdownOpen)}
                  className="w-full px-4 py-3 bg-white hover:bg-stone-50 flex items-center justify-between text-left transition cursor-pointer border-b border-stone-200/80"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                      <Plus className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="font-bold text-xs text-stone-900">
                        + Add More Orders & Fiesta Trays
                      </p>
                      <p className="text-[10px] text-stone-500">
                        Click dropdown to browse all lechons, spicy pork belly, and side trays
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {Object.values(additionalItemsMap).filter((v) => v.checked).length > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-[10px] font-bold">
                        {Object.values(additionalItemsMap).filter((v) => v.checked).length} added
                      </span>
                    )}
                    {isAddMoreDropdownOpen ? (
                      <ChevronUp className="w-4 h-4 text-stone-500" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-stone-500" />
                    )}
                  </div>
                </button>

                {/* Dropdown Options List */}
                {isAddMoreDropdownOpen && (
                  <div className="p-3 divide-y divide-stone-200 bg-stone-50 max-h-64 overflow-y-auto">
                    {products.map((prod) => {
                      // Avoid showing primary product in additional items if already selected
                      const isPrimary = primaryProduct?.id === prod.id;
                      const isChecked = additionalItemsMap[prod.id]?.checked ?? false;
                      const currentQty = additionalItemsMap[prod.id]?.quantity ?? 1;

                      return (
                        <div
                          key={prod.id}
                          className="py-2.5 flex items-center justify-between gap-3 text-xs"
                        >
                          <label className="flex items-start gap-2.5 cursor-pointer flex-1 min-w-0">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleAdditionalItem(prod)}
                              className="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer mt-0.5 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className={`font-bold ${isChecked ? 'text-red-700' : 'text-stone-900'} truncate`}>
                                {prod.name}
                              </p>
                              <p className="text-[10px] text-stone-500">
                                {prod.servings || 'Traditional Recipe'} · ₱{prod.price.toLocaleString()}
                              </p>
                            </div>
                          </label>

                          {/* Quantity Stepper when checked */}
                          {isChecked ? (
                            <div className="flex items-center gap-1.5 bg-white border border-stone-300 rounded-lg p-0.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleUpdateAdditionalQty(prod.id, -1)}
                                className="p-1 hover:bg-stone-100 rounded text-stone-600 cursor-pointer"
                                title="Decrease quantity"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-mono font-bold text-xs px-1 text-stone-900">
                                {currentQty}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateAdditionalQty(prod.id, 1)}
                                className="p-1 hover:bg-stone-100 rounded text-stone-600 cursor-pointer"
                                title="Increase quantity"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <span className="font-mono font-bold text-stone-600 shrink-0">
                              ₱{prod.price.toLocaleString()}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* TOTAL OF ALL ORDERS SUMMARY BAR (Option to unselect checkbox, displays live subtotal) */}
              <div className="p-4 bg-gradient-to-br from-amber-50 to-red-50/50 rounded-2xl border border-amber-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4 text-amber-700" />
                    <span className="font-bold text-xs uppercase tracking-wider text-amber-950">
                      Total of All Orders ({totalItemsCount} item{totalItemsCount !== 1 ? 's' : ''})
                    </span>
                  </div>
                  <span className="font-mono text-base font-black text-red-700">
                    ₱{ordersSubtotal.toLocaleString()}
                  </span>
                </div>

                {/* Selected Items Chips with Unselect Checkbox Option */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeOrderItems.map((item) => (
                    <div
                      key={item.productId}
                      className="inline-flex items-center gap-1.5 bg-white border border-amber-300 px-2.5 py-1 rounded-xl text-[11px] shadow-2xs font-semibold text-stone-800"
                    >
                      <span>{item.name} ({item.quantity}×)</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (primaryProduct?.id === item.productId) {
                            setPrimaryProduct(null);
                          } else {
                            setAdditionalItemsMap((prev) => ({
                              ...prev,
                              [item.productId]: { checked: false, quantity: 0 },
                            }));
                          }
                        }}
                        className="text-stone-400 hover:text-red-700 transition cursor-pointer font-bold ml-1"
                        title="Unselect item"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-2 border-t border-amber-200/60 flex items-center justify-between text-xs text-stone-600">
                  <span>Downpayment Preview ({orderType === 'rush' ? '100% Rush' : '50%'}):</span>
                  <span className="font-mono font-bold text-stone-900">
                    ₱{(orderType === 'rush' ? ordersSubtotal : Math.ceil(ordersSubtotal * 0.5)).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Order Urgency */}
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  Order Urgency
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOrderType('reservation')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      orderType === 'reservation'
                        ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <p className="font-bold text-stone-900 text-xs">Standard Reservation</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">50% downpayment</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderType('rush')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer relative ${
                      orderType === 'rush'
                        ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <span className="absolute top-2 right-2 text-[9px] font-bold uppercase bg-red-600 text-white px-1.5 py-0.5 rounded">
                      Fast Track
                    </span>
                    <p className="font-bold text-red-700 text-xs">Emergency Rush</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">100% full downpayment</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOrderType('advance_booking')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      orderType === 'advance_booking'
                        ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <p className="font-bold text-stone-900 text-xs">Advance Fiesta</p>
                    <p className="text-[11px] text-stone-500 mt-0.5">50% downpayment</p>
                  </button>
                </div>
              </div>

              {/* Event Date & Target Dispatch Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs focus:ring-2 focus:ring-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">Target Dispatch Time</label>
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs focus:ring-2 focus:ring-red-600"
                  />
                </div>
              </div>

              {/* Fulfillment & Destination (Integrated into Schedule) */}
              <div className="space-y-3 pt-1">
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Fulfillment & Delivery
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFulfillmentType('pickup')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      fulfillmentType === 'pickup'
                        ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <p className="font-bold text-stone-900 text-xs">Customer Pick-up</p>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">Free (₱0)</p>
                    <p className="text-[10px] text-stone-500 mt-1 truncate">FBS Compound, Maguikay, Mandaue</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFulfillmentType('delivery')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      fulfillmentType === 'delivery'
                        ? 'border-red-600 bg-red-50/50 ring-2 ring-red-600/20'
                        : 'border-stone-200 bg-white hover:bg-stone-50'
                    }`}
                  >
                    <p className="font-bold text-stone-900 text-xs">Metro Cebu Delivery</p>
                    <p className="text-[11px] text-stone-600 font-semibold mt-0.5">Starting at ₱150</p>
                    <p className="text-[10px] text-stone-500 mt-1">Live Google Maps rider tracking</p>
                  </button>
                </div>

                {fulfillmentType === 'delivery' && (
                  <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Delivery Destination</label>
                      <select
                        value={selectedZone}
                        onChange={(e) => setSelectedZone(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-semibold text-stone-800"
                      >
                        {CEBU_DELIVERY_ZONES.map((zone) => (
                          <option key={zone.city} value={zone.city}>
                            {zone.city} — ₱{zone.baseFee}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Complete Address</label>
                      <input
                        type="text"
                        placeholder="House/Unit #, Street, Subdivision, Barangay, City"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">Landmark / Guard Instructions</label>
                      <input
                        type="text"
                        placeholder="e.g. Near church, yellow gate, green roof"
                        value={deliveryLandmark}
                        onChange={(e) => setDeliveryLandmark(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Recipient Toggle */}
              <div>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={!isOrderingForSelf}
                    onChange={(e) => setIsOrderingForSelf(!e.target.checked)}
                    className="w-4 h-4 rounded text-red-600 focus:ring-red-500 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-stone-800">
                    Ordering for someone else? (Gift / Event Host)
                  </span>
                </label>

                {!isOrderingForSelf && (
                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-3 rounded-xl border border-stone-200">
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">Recipient Name</label>
                      <input
                        type="text"
                        placeholder="Recipient full name"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1">Recipient Phone</label>
                      <input
                        type="tel"
                        placeholder="09xx xxx xxxx"
                        value={recipientPhone}
                        onChange={(e) => setRecipientPhone(e.target.value)}
                        className="w-full px-3 py-1.5 bg-white border border-stone-300 rounded-lg text-xs font-mono"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Preparation Notes */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Preparation Notes (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Extra crispy skin, spicy tanglad stuffing, split head"
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-xs focus:ring-2 focus:ring-red-600"
                />
              </div>
            </div>
          )}

          {/* STEP 2: REVIEW & TERMS (RA 11967 Compliance) */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 divide-y divide-stone-200 text-xs">
                <div className="pb-2 flex items-center justify-between font-bold text-stone-700 uppercase tracking-wider text-[11px]">
                  <span>Item Description</span>
                  <span>Line Total</span>
                </div>

                {activeOrderItems.map((item, idx) => (
                  <div key={idx} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-bold text-stone-900">{item.name}</span>
                      <span className="text-stone-500 ml-1.5">× {item.quantity}</span>
                      <p className="text-[10px] text-stone-400 font-mono">₱{item.price.toLocaleString()} each</p>
                    </div>
                    <span className="font-mono font-bold text-stone-900">
                      ₱{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}

                <div className="py-2.5 flex items-center justify-between text-stone-600">
                  <div>
                    <span className="font-semibold">Fulfillment Fee</span>
                    <span className="text-stone-400 block text-[10px]">
                      {fulfillmentType === 'pickup' ? 'Pick-up in Mandaue Kitchen' : `Delivery to ${selectedZone}`}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-stone-900">
                    {deliveryFee === 0 ? 'FREE' : `₱${deliveryFee}`}
                  </span>
                </div>

                <div className="pt-3 flex items-center justify-between font-bold text-sm text-stone-900">
                  <span>Total of All Orders</span>
                  <span className="font-mono text-lg text-red-700">₱{grandTotalAmount.toLocaleString()}</span>
                </div>

                <div className="pt-2 flex items-center justify-between font-bold text-xs text-amber-800">
                  <span>Required Downpayment ({orderType === 'rush' ? '100% Rush' : '50%'})</span>
                  <span className="font-mono text-base text-amber-900">₱{depositRequired.toLocaleString()}</span>
                </div>
              </div>

              {/* Schedule Confirmation Summary */}
              <div className="p-3 bg-stone-100 rounded-xl border border-stone-200 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-stone-500 font-semibold block text-[10px]">Event Date & Time</span>
                  <span className="font-bold text-stone-900">{eventDate} at {eventTime}</span>
                </div>
                <div>
                  <span className="text-stone-500 font-semibold block text-[10px]">Fulfillment Destination</span>
                  <span className="font-bold text-stone-900 truncate block">
                    {fulfillmentType === 'pickup' ? 'Mandaue Kitchen Pit' : deliveryAddress || selectedZone}
                  </span>
                </div>
              </div>

              {/* Asymmetric Cancellation Clause (RA 11967 Compliance) */}
              <div className="bg-red-50/80 border border-red-200 rounded-2xl p-4 space-y-2.5">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-red-950 uppercase">
                      Reservation, Cancellation & Consumer Protection (RA 11967)
                    </h4>
                    <p className="text-[11px] text-stone-700 leading-relaxed mt-1">
                      <strong>Customer Change of Mind:</strong> Cancellations &gt; 48 hours before dispatch incur a 60% fee (or deposit forfeiture). Within 48 hours once roasting has commenced, orders cannot be cancelled by the buyer.
                      <br />
                      <strong>Merchant Performance Guarantee:</strong> If An-An's Lechon fails to dispatch or delivers non-conforming items, you are entitled under Section 20 of RA 11967 to a 100% immediate full refund or replacement.
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-red-200/70">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={policyAccepted}
                      onChange={(e) => setPolicyAccepted(e.target.checked)}
                      className="w-4 h-4 rounded text-red-700 focus:ring-red-600 shrink-0 mt-0.5 cursor-pointer"
                    />
                    <span className="text-xs font-semibold text-stone-900">
                      I have reviewed the schedule ({eventDate} at {eventTime}) and <strong>explicitly agree to the terms under RA 11967</strong>.
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PAYMENT (Cash Payment in Person, GCash, Bank Transfers) */}
          {step === 3 && (
            <div className="space-y-4">
              {/* Payment Header Summary */}
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-emerald-950 flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    Order Summary & Downpayment
                  </span>
                  <h4 className="text-sm font-bold mt-0.5">Total of All Orders: ₱{grandTotalAmount.toLocaleString()}</h4>
                  <p className="text-xs text-emerald-800 mt-1">
                    Required Downpayment: <strong className="font-mono text-emerald-950 text-sm">₱{depositRequired.toLocaleString()}</strong> ({orderType === 'rush' ? '100% Rush' : '50%'})
                  </p>
                </div>
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              </div>

              {/* Channel Selector: Cash Payment in Person, GCash, Bank Transfers */}
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">
                  Select Checkout Payment Option
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash_in_person')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'cash_in_person'
                        ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-600/20 shadow-xs'
                        : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-bold text-xs">Cash in Person</span>
                    </div>
                    <p className="text-[10px] text-stone-500 mt-1">
                      Pay upon store pick-up or COD delivery
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('gcash')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'gcash'
                        ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-600/20 shadow-xs'
                        : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="font-bold text-xs">GCash Transfer</span>
                    </div>
                    <p className="text-[10px] text-stone-500 mt-1">
                      Instant mobile e-wallet transfer
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('bdo')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                      paymentMethod === 'bdo' || paymentMethod === 'bpi'
                        ? 'border-red-600 bg-red-50 text-red-900 ring-2 ring-red-600/20 shadow-xs'
                        : 'border-stone-200 bg-white hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-amber-700 shrink-0" />
                      <span className="font-bold text-xs">Bank Transfers</span>
                    </div>
                    <p className="text-[10px] text-stone-500 mt-1">
                      BDO or BPI Online Banking
                    </p>
                  </button>
                </div>
              </div>

              {/* Payment Details Container */}
              <div className="bg-stone-50 p-4 rounded-2xl border border-stone-200 space-y-3.5">
                {/* 1. Cash Payment in Person Info */}
                {paymentMethod === 'cash_in_person' && (
                  <div className="space-y-2">
                    <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs space-y-1">
                      <p className="font-bold text-stone-900 flex items-center gap-1.5 text-emerald-800">
                        <Banknote className="w-4 h-4" />
                        <span>Pay in Cash Upon Pick-up or Delivery</span>
                      </p>
                      <p className="text-stone-600 text-[11px] leading-relaxed">
                        {fulfillmentType === 'pickup'
                          ? `Pay your downpayment/balance directly at our Mandaue Roasting Kitchen (${BUSINESS_INFO.location}) when picking up your crispy lechon.`
                          : 'Pay cash to our official courier driver upon delivery at your designated Metro Cebu location.'}
                      </p>
                      <p className="text-[10px] text-stone-500 font-semibold pt-1">
                        ✓ No online receipt upload required. Our roasting master will confirm your kitchen slot upon booking submission.
                      </p>
                    </div>
                  </div>
                )}

                {/* 2. GCash Account Details */}
                {paymentMethod === 'gcash' && (
                  <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs space-y-1">
                    <p className="text-stone-500 font-semibold">Official GCash Merchant Account:</p>
                    <p className="font-bold text-stone-900">{BUSINESS_INFO.gcashAccountName}</p>
                    <p className="font-mono text-base font-black text-blue-600">{BUSINESS_INFO.gcashNumber}</p>
                  </div>
                )}

                {/* 3. Bank Transfers Details */}
                {(paymentMethod === 'bdo' || paymentMethod === 'bpi') && (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bdo')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer ${
                          paymentMethod === 'bdo' ? 'bg-red-700 text-white border-red-700' : 'bg-white text-stone-700'
                        }`}
                      >
                        BDO Account
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bpi')}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer ${
                          paymentMethod === 'bpi' ? 'bg-red-700 text-white border-red-700' : 'bg-white text-stone-700'
                        }`}
                      >
                        BPI Account
                      </button>
                    </div>

                    <div className="p-3 bg-white rounded-xl border border-stone-200 text-xs">
                      {paymentMethod === 'bdo' ? (
                        <>
                          <p className="text-stone-500 font-semibold">BDO Savings Account:</p>
                          <p className="font-bold text-stone-900">{BUSINESS_INFO.bdoAccountName}</p>
                          <p className="font-mono text-base font-black text-blue-800">{BUSINESS_INFO.bdoAccountNumber}</p>
                        </>
                      ) : (
                        <>
                          <p className="text-stone-500 font-semibold">BPI Savings Account:</p>
                          <p className="font-bold text-stone-900">{BUSINESS_INFO.bpiAccountName}</p>
                          <p className="font-mono text-base font-black text-red-700">{BUSINESS_INFO.bpiAccountNumber}</p>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Reference Number & Screenshot for GCash / Bank Transfers */}
                {paymentMethod !== 'cash_in_person' && (
                  <div className="space-y-3 pt-1 border-t border-stone-200">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Transaction / Reference Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. GCash Ref 908122481 or Bank Ref 77123"
                        value={referenceNo}
                        onChange={(e) => setReferenceNo(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-red-600"
                      />
                    </div>

                    {!uploadLater ? (
                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-stone-700">
                          Payment Receipt Screenshot
                        </label>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-stone-50 text-stone-700 rounded-xl text-xs font-semibold cursor-pointer border border-stone-300 transition shadow-2xs">
                            <Upload className="w-4 h-4 text-stone-500" />
                            <span>{isCompressing ? 'Compressing photo...' : 'Upload Screenshot'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleImageFileChange}
                              disabled={isCompressing}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setUploadLater(true)}
                            className="text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
                          >
                            Upload screenshot later
                          </button>
                        </div>

                        {compressionInfo && (
                          <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-900">
                            <strong>Client-Side Canvas Compressed:</strong> {compressionInfo.originalSizeFormatted} →{' '}
                            <span className="font-bold">{compressionInfo.compressedSizeFormatted}</span> (
                            {compressionInfo.percentSaved}% reduced for fast mobile transmission)
                          </div>
                        )}

                        {proofPreviewUrl && (
                          <div className="mt-2 p-2 bg-white rounded-xl inline-block border border-stone-200">
                            <img
                              src={proofPreviewUrl}
                              alt="Proof Preview"
                              className="h-28 rounded-lg object-cover border border-stone-300 shadow-xs"
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 flex items-center justify-between text-xs text-amber-900">
                        <span>Receipt screenshot will be uploaded later via Order Tracker.</span>
                        <button
                          type="button"
                          onClick={() => setUploadLater(false)}
                          className="font-bold underline text-amber-800 cursor-pointer"
                        >
                          Upload now
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with 3-Step Controls */}
        <div className="bg-stone-50 border-t border-stone-200 shrink-0">
          {formError && (
            <div className="px-6 py-2 bg-red-100 border-b border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
              <span className="font-semibold">{formError}</span>
            </div>
          )}

          <div className="px-6 py-4 flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => (s - 1) as 1 | 2)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 cursor-pointer transition"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step === 1 && (
              <button
                type="button"
                onClick={handleProceedToReview}
                className="flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer active:scale-95 shadow-md shadow-red-950/20"
              >
                <span>Continue to Review</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                type="button"
                onClick={handleProceedToPayment}
                className="flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer active:scale-95 shadow-md shadow-red-950/20"
              >
                <span>Proceed to Payment</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {step === 3 && (
              <button
                type="button"
                onClick={handleFinalizeBooking}
                disabled={isSubmitting}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer active:scale-95 shadow-md shadow-emerald-950/20 flex items-center gap-2"
              >
                {isSubmitting && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                <span>
                  {isSubmitting
                    ? 'Confirming Booking...'
                    : paymentMethod === 'cash_in_person'
                    ? 'Confirm Cash Booking'
                    : 'Confirm Order & Submit Payment'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
