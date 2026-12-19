import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import {
  X,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Gift,
  Plus,
  Minus,
  Trash2,
  Award,
  Check,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';

interface CustomerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout?: () => void;
}

export const CustomerProfileModal: React.FC<CustomerProfileModalProps> = ({
  isOpen,
  onClose,
  onProceedToCheckout,
}) => {
  const {
    currentUser,
    updateProfile,
    addSavedAddress,
    removeSavedAddress,
    addAlternatePhone,
    removeAlternatePhone,
    logout,
  } = useAuth();

  const { cart, cartCount, cartSubtotal, updateQuantity, removeFromCart, clearCart } = useOrders();
  const [activeTab, setActiveTab] = useState<'profile' | 'basket'>('profile');

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [dateOfBirth, setDateOfBirth] = useState(currentUser?.dateOfBirth || '');
  const [occasionConsent, setOccasionConsent] = useState(currentUser?.occasionGreetingConsent ?? true);

  // New Address Form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newLabel, setNewLabel] = useState('Home');
  const [newAddress, setNewAddress] = useState('');
  const [newLandmark, setNewLandmark] = useState('');

  // New Phone Form
  const [newPhone, setNewPhone] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSaveBasic = async () => {
    await updateProfile({
      fullName,
      email,
      dateOfBirth: dateOfBirth || undefined,
      occasionGreetingConsent: occasionConsent,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleAddAddr = async () => {
    if (!newAddress.trim()) return;
    await addSavedAddress({
      label: newLabel,
      address: newAddress,
      landmark: newLandmark,
    });
    setNewAddress('');
    setNewLandmark('');
    setShowAddAddress(false);
  };

  const handleAddPhone = async () => {
    if (!newPhone.trim()) return;
    await addAlternatePhone(newPhone.trim());
    setNewPhone('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-red-700 flex items-center justify-center text-white font-bold text-xs">
              {currentUser?.fullName.charAt(0) || <User className="w-4 h-4" />}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Customer Account
              </span>
              <h2 className="text-base font-bold">Profile & Addresses</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Strip: Profile & Integrated Personal Basket */}
        <div className="flex border-b border-stone-200 bg-stone-50 px-6 pt-2 gap-5 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-2.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
              activeTab === 'profile'
                ? 'border-red-700 text-red-700 font-extrabold'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            <span>Profile & Addresses</span>
          </button>
          <button
            onClick={() => setActiveTab('basket')}
            className={`pb-2.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 ${
              activeTab === 'basket'
                ? 'border-red-700 text-red-700 font-extrabold'
                : 'border-transparent text-stone-500 hover:text-stone-900'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>My Order Basket</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-red-700 text-white text-[10px] font-black">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Loyal Customer Banner if designated */}
        {currentUser?.isLoyalCustomer && activeTab === 'profile' && (
          <div className="bg-gradient-to-r from-amber-500/15 via-red-500/10 to-amber-500/15 border-b border-amber-200 px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-stone-900">⭐ An-An’s Loyal Customer Club</p>
                <p className="text-[11px] text-stone-600">
                  {currentUser.orderCount} Verified Cebu Lechon Orders
                </p>
              </div>
            </div>
            <span className="text-[10px] font-black uppercase text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded">
              VIP Tier
            </span>
          </div>
        )}

        {/* Body (Scrollable) */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-stone-800">
          {activeTab === 'basket' ? (
            /* Integrated Personal Basket View */
            <div className="space-y-4">
              {cart.length === 0 ? (
                <div className="py-12 text-center space-y-3 bg-stone-50 rounded-2xl border border-stone-200 p-6">
                  <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
                  <h4 className="font-bold text-sm text-stone-800">Your Basket is Empty</h4>
                  <p className="text-xs text-stone-500 max-w-xs mx-auto">
                    Explore our authentic Mandaue native whole lechons, spicy pork bellies, and fiesta packages.
                  </p>
                  <button
                    onClick={onClose}
                    className="inline-flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    <span>Browse Menu Catalog</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 divide-y divide-stone-200">
                    {cart.map((item) => (
                      <div key={item.productId} className="py-3 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <h5 className="font-bold text-xs text-stone-900">{item.name}</h5>
                          <p className="text-[11px] text-stone-500 font-mono">
                            ₱{item.price.toLocaleString()} each
                          </p>
                          {item.notes && (
                            <p className="text-[10px] text-stone-400 italic mt-0.5">{item.notes}</p>
                          )}
                        </div>

                        {/* Quantity Stepper */}
                        <div className="flex items-center gap-1.5 bg-white border border-stone-300 rounded-lg p-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, -1)}
                            className="p-1 hover:bg-stone-100 rounded text-stone-600 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono font-bold text-xs px-1 text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.productId, 1)}
                            className="p-1 hover:bg-stone-100 rounded text-stone-600 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-mono font-bold text-xs text-red-700">
                            ₱{(item.price * item.quantity).toLocaleString()}
                          </p>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            className="text-[10px] text-stone-400 hover:text-red-600 underline cursor-pointer mt-0.5"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Subtotal & Action Bar */}
                  <div className="p-4 bg-stone-100 rounded-2xl border border-stone-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-stone-600">Basket Subtotal</span>
                      <span className="font-mono text-base font-black text-red-700">
                        ₱{cartSubtotal.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={clearCart}
                        className="px-3 py-2 text-xs font-semibold text-stone-500 hover:text-red-700 cursor-pointer"
                      >
                        Clear Basket
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onProceedToCheckout) onProceedToCheckout();
                        }}
                        className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-red-700 to-amber-700 hover:from-red-800 hover:to-amber-800 text-white font-bold text-xs py-2.5 rounded-xl shadow-md cursor-pointer transition active:scale-95"
                      >
                        <span>Proceed to 3-Step Checkout</span>
                        <ArrowRight className="w-4 h-4 text-amber-300" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Profile & Addresses View */
            <>
          {/* Contact & Personal Information */}
          <div className="space-y-3.5 bg-stone-50 p-4 rounded-2xl border border-stone-200">
            <h3 className="font-bold text-xs uppercase tracking-wider text-stone-500">
              Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Full Customer Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs focus:ring-2 focus:ring-red-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs focus:ring-2 focus:ring-red-600 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-stone-700 mb-1">Primary Verified Phone</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={currentUser?.primaryPhone || ''}
                  disabled
                  className="w-full px-3 py-2 bg-stone-200/70 border border-stone-300 rounded-xl text-xs font-mono text-stone-600 cursor-not-allowed"
                />
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-md shrink-0">
                  Verified
                </span>
              </div>
            </div>

            {/* Optional DOB with occasion consent (ADD requirement from brief) */}
            <div className="pt-2 border-t border-stone-200/80 space-y-2.5">
              <div className="flex items-start gap-2">
                <Gift className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <label className="block font-bold text-stone-900">
                    Optional Date of Birth (Birthday Celebrations)
                  </label>
                  <p className="text-[10px] text-stone-500 leading-relaxed">
                    Optional and kept strictly private. Used exclusively to send customer appreciation birthday greetings and special anniversary lechon discounts.
                  </p>
                </div>
              </div>

              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className="w-full sm:w-1/2 px-3 py-2 bg-white border border-stone-300 rounded-xl text-xs focus:ring-2 focus:ring-red-600 focus:outline-hidden"
              />

              <label className="flex items-center gap-2 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={occasionConsent}
                  onChange={(e) => setOccasionConsent(e.target.checked)}
                  className="w-3.5 h-3.5 rounded text-red-600 focus:ring-red-500 cursor-pointer"
                />
                <span className="text-[11px] text-stone-700 font-medium">
                  Yes, I consent to receive birthday and special occasion greetings from An-An's Lechon.
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSaveBasic}
                className="flex items-center gap-1.5 px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition cursor-pointer"
              >
                {savedSuccess ? <Check className="w-3.5 h-3.5" /> : null}
                <span>{savedSuccess ? 'Saved!' : 'Save Personal Details'}</span>
              </button>
            </div>
          </div>

          {/* Alternate Verified Phone Numbers */}
          <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
            <h3 className="font-bold text-xs uppercase tracking-wider text-stone-500">
              Additional Contact Numbers
            </h3>
            <p className="text-[11px] text-stone-500">
              Add backup mobile numbers for delivery coordinators when you are in meetings or transit.
            </p>

            <div className="space-y-2">
              {currentUser?.alternatePhones?.map((phone, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-stone-200"
                >
                  <span className="font-mono text-xs font-semibold text-stone-800">{phone}</span>
                  <button
                    onClick={() => removeAlternatePhone(phone)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer"
                    title="Remove phone"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="tel"
                placeholder="09xx xxx xxxx"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="flex-1 px-3 py-1.5 bg-white border border-stone-300 rounded-xl text-xs font-mono"
              />
              <button
                onClick={handleAddPhone}
                className="px-3 py-1.5 bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Saved Delivery Addresses */}
          <div className="space-y-3 bg-stone-50 p-4 rounded-2xl border border-stone-200">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs uppercase tracking-wider text-stone-500">
                Saved Delivery Addresses
              </h3>
              <button
                onClick={() => setShowAddAddress(!showAddAddress)}
                className="text-[11px] font-bold text-red-700 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Address</span>
              </button>
            </div>

            {/* Address list */}
            <div className="space-y-2">
              {currentUser?.savedAddresses?.map((addr) => (
                <div
                  key={addr.id}
                  className="p-3 bg-white rounded-xl border border-stone-200 flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-bold uppercase text-red-700 bg-red-50 px-1.5 py-0.5 rounded">
                      {addr.label}
                    </span>
                    <p className="text-xs font-semibold text-stone-900 mt-1">{addr.address}</p>
                    {addr.landmark && (
                      <p className="text-[10px] text-stone-500 mt-0.5">Landmark: {addr.landmark}</p>
                    )}
                  </div>
                  <button
                    onClick={() => removeSavedAddress(addr.id)}
                    className="text-stone-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                    title="Remove address"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Inline Add Address Form */}
            {showAddAddress && (
              <div className="p-3.5 bg-white rounded-xl border border-stone-300 space-y-2.5">
                <div className="grid grid-cols-3 gap-2">
                  {['Home', 'Work', 'Party Venue'].map((lbl) => (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => setNewLabel(lbl)}
                      className={`py-1 text-[11px] font-bold rounded-lg border cursor-pointer ${
                        newLabel === lbl ? 'bg-red-700 text-white border-red-700' : 'bg-stone-50 text-stone-700'
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  placeholder="Street Address, Subdivision, Barangay, City"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-300 rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Nearest Landmark / Delivery Instructions"
                  value={newLandmark}
                  onChange={(e) => setNewLandmark(e.target.value)}
                  className="w-full px-3 py-1.5 border border-stone-300 rounded-lg text-xs"
                />
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    onClick={() => setShowAddAddress(false)}
                    className="px-3 py-1 text-xs text-stone-500"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddAddr}
                    className="px-4 py-1.5 bg-red-700 text-white font-bold rounded-lg text-xs hover:bg-red-800"
                  >
                    Save Address
                  </button>
                </div>
              </div>
            )}
          </div>
          </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <button
            onClick={() => {
              logout();
              onClose();
            }}
            className="text-xs font-bold text-stone-500 hover:text-red-700 cursor-pointer"
          >
            Sign Out
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-stone-900 text-white rounded-xl text-xs font-bold hover:bg-stone-800 transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
