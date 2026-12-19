import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ReCaptchaWidget } from '../common/ReCaptchaWidget';
import {
  X,
  Phone,
  KeyRound,
  User,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Gift,
  ArrowRight,
  LogOut,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'login',
}) => {
  const {
    currentUser,
    sendOtp,
    verifyOtp,
    registerCustomer,
    logout,
    isLoading,
    otpCooldownSeconds,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register'>(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  // Login with OTP state
  const [loginPhone, setLoginPhone] = useState(currentUser?.primaryPhone || '0917 123 4567');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccess, setAuthSuccess] = useState<string | null>(null);

  // reCAPTCHA verification states
  const [loginRecaptcha, setLoginRecaptcha] = useState(false);
  const [regRecaptcha, setRegRecaptcha] = useState(false);

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regLandmark, setRegLandmark] = useState('');
  const [regBirthdate, setRegBirthdate] = useState('');
  const [regConsent, setRegConsent] = useState(true);

  if (!isOpen) return null;

  const handleSendOtp = async () => {
    setAuthError(null);
    setAuthSuccess(null);

    const cleanPhone = loginPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setAuthError('Please enter a valid 11-digit Philippine mobile number (e.g. 0917 123 4567).');
      return;
    }

    if (!loginRecaptcha) {
      setAuthError('Please check the reCAPTCHA box to verify you are not a robot before requesting an SMS code.');
      return;
    }

    const res = await sendOtp(loginPhone);
    if (!res.success) {
      setAuthError(res.message || 'Unable to send OTP. Please try again.');
    } else {
      setOtpSent(true);
      setOtpCode('123456'); // prefill demo code for convenience
      setAuthSuccess('6-digit verification code sent via SMS. Enter 123456 to verify.');
    }
  };

  const handleVerifyOtp = async () => {
    setAuthError(null);
    if (!otpCode.trim()) {
      setAuthError('Please enter the 6-digit code received on your phone.');
      return;
    }

    const ok = await verifyOtp(otpCode);
    if (!ok) {
      setAuthError('Invalid code. Please enter 123456 or request a new code.');
    } else {
      setAuthSuccess('Welcome! You are now logged in.');
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!regName.trim()) {
      setAuthError('Please provide your full name.');
      return;
    }

    const cleanPhone = regPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setAuthError('Please enter a valid Philippine mobile number (e.g. 0917 123 4567).');
      return;
    }

    if (!regAddress.trim()) {
      setAuthError('Please provide your default delivery address or area in Metro Cebu.');
      return;
    }

    if (!regRecaptcha) {
      setAuthError('Please complete the reCAPTCHA verification to proceed with registration.');
      return;
    }

    try {
      await registerCustomer({
        fullName: regName.trim(),
        phone: regPhone.trim(),
        address: regAddress.trim(),
        landmark: regLandmark.trim() || undefined,
        dateOfBirth: regBirthdate || undefined,
        occasionGreetingConsent: regConsent,
      });

      setAuthSuccess('Account registered successfully! Welcome to An-An’s Lechon.');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Registration failed. Please check inputs.');
    }
  };

  const handleFillDemo = () => {
    setLoginPhone('0917 123 4567');
    setAuthError(null);
  };

  const handleFillDemoReg = () => {
    setRegName('Juan dela Cruz');
    setRegPhone('0918 555 7890');
    setRegAddress('12 Banilad Road, Cebu City');
    setRegLandmark('Near Country Club');
    setRegBirthdate('1990-06-12');
    setRegConsent(true);
    setAuthError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              An-An’s Lechon Mandaue
            </span>
            <h2 className="text-base sm:text-lg font-bold">Customer Portal</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Tabs */}
        <div className="bg-stone-100 p-1.5 border-b border-stone-200 flex items-center shrink-0">
          <button
            onClick={() => {
              setActiveTab('login');
              setAuthError(null);
              setAuthSuccess(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer text-center ${
              activeTab === 'login'
                ? 'bg-white text-red-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Login (Phone OTP)
          </button>
          <button
            onClick={() => {
              setActiveTab('register');
              setAuthError(null);
              setAuthSuccess(null);
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition cursor-pointer text-center ${
              activeTab === 'register'
                ? 'bg-white text-red-700 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Register New Customer
          </button>
        </div>

        {/* Notification alerts */}
        {authError && (
          <div className="bg-red-50 border-b border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="flex-1">{authError}</span>
          </div>
        )}

        {authSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 p-3.5 text-xs text-emerald-800 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span className="flex-1">{authSuccess}</span>
          </div>
        )}

        {/* Tab 1: LOGIN */}
        {activeTab === 'login' && (
          <div className="p-6 space-y-4 overflow-y-auto">
            {currentUser ? (
              <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-700 text-white font-black flex items-center justify-center text-sm">
                    {currentUser.fullName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-stone-900">{currentUser.fullName}</h3>
                    <p className="text-xs text-stone-500">{currentUser.primaryPhone}</p>
                  </div>
                </div>

                <div className="text-xs text-stone-600 bg-white p-3 rounded-xl border border-stone-200 space-y-1">
                  <p><strong>Default Address:</strong> {currentUser.defaultAddress || 'None specified'}</p>
                  <p><strong>Total Orders:</strong> {currentUser.orderCount || 0}</p>
                </div>

                <button
                  onClick={logout}
                  className="w-full py-2 bg-stone-200 hover:bg-stone-300 text-stone-800 rounded-xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out / Switch Account</span>
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-stone-700">Philippine Mobile Number</label>
                    <button
                      type="button"
                      onClick={handleFillDemo}
                      className="text-[11px] font-bold text-red-700 hover:underline cursor-pointer"
                    >
                      Fill Demo (0917 123 4567)
                    </button>
                  </div>

                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      placeholder="0917 123 4567"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      disabled={otpSent}
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1">
                    SMS OTP rate limited: Max 3 requests per 15 minutes.
                  </p>
                </div>

                {/* Interactive reCAPTCHA Verification */}
                {!otpSent && (
                  <ReCaptchaWidget
                    isVerified={loginRecaptcha}
                    onVerify={setLoginRecaptcha}
                    disabled={isLoading}
                  />
                )}

                {!otpSent ? (
                  <button
                    onClick={handleSendOtp}
                    disabled={isLoading || otpCooldownSeconds > 0}
                    className="w-full py-3 bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition"
                  >
                    {isLoading ? (
                      <span>Sending SMS Code...</span>
                    ) : otpCooldownSeconds > 0 ? (
                      <span>Resend in {otpCooldownSeconds}s</span>
                    ) : (
                      <>
                        <span>Send 6-Digit OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-stone-200">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Enter 6-Digit Verification Code
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="123456"
                          value={otpCode}
                          onChange={(e) => setOtpCode(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-sm font-mono font-bold text-center tracking-widest focus:ring-2 focus:ring-red-600"
                        />
                      </div>
                      <p className="text-[10px] text-stone-400 mt-1">
                        Enter demo code <strong>123456</strong> for testing.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setOtpSent(false)}
                        className="flex-1 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl"
                      >
                        Change Number
                      </button>
                      <button
                        onClick={handleVerifyOtp}
                        disabled={isLoading}
                        className="flex-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition"
                      >
                        {isLoading ? 'Verifying...' : 'Verify & Login'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: REGISTER */}
        {activeTab === 'register' && (
          <form onSubmit={handleRegister} className="p-6 space-y-3.5 overflow-y-auto text-xs text-stone-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Customer Information
              </span>
              <button
                type="button"
                onClick={handleFillDemoReg}
                className="text-[11px] font-bold text-red-700 hover:underline cursor-pointer"
              >
                Fill Sample Data
              </button>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Full Name *</label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="e.g. Maria Santos"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Mobile Number (SMS OTP) *</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="0917 123 4567"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl font-mono focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Delivery Address (Metro Cebu) *</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                <textarea
                  rows={2}
                  placeholder="Unit/House, Street, Barangay, City (e.g. Mandaue, Cebu City, Lapu-Lapu)"
                  value={regAddress}
                  onChange={(e) => setRegAddress(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-red-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Nearby Landmark (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Near J Centre Mall or beside Church"
                value={regLandmark}
                onChange={(e) => setRegLandmark(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-red-600"
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Birthday (Optional)</label>
              <input
                type="date"
                value={regBirthdate}
                onChange={(e) => setRegBirthdate(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl"
              />
            </div>

            <div className="p-3 bg-stone-50 rounded-xl border border-stone-200">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={regConsent}
                  onChange={(e) => setRegConsent(e.target.checked)}
                  className="w-4 h-4 rounded text-red-600 mt-0.5"
                />
                <span className="text-[11px] text-stone-600 leading-snug">
                  I agree to receive birthday lechon perks, VIP loyalty discounts, and dispatch updates via SMS.
                </span>
              </label>
            </div>

            {/* Interactive reCAPTCHA Verification for Registration */}
            <div className="pt-1">
              <ReCaptchaWidget
                isVerified={regRecaptcha}
                onVerify={setRegRecaptcha}
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white font-bold rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-2 mt-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isLoading ? 'Creating Account...' : 'Complete Registration'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
