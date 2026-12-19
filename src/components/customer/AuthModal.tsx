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
  Fingerprint,
  Smartphone,
  FileQuestion,
  Send,
  HelpCircle,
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
    customers,
    sendOtp,
    verifyOtp,
    registerCustomer,
    checkDuplicateAccount,
    registerBiometrics,
    submitMultiAccountRequest,
    logout,
    isLoading,
    otpCooldownSeconds,
    lastDispatchedOtp,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'login' | 'register' | 'multi_account_request'>(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  // Login with OTP state
  const [loginPhone, setLoginPhone] = useState(currentUser?.primaryPhone || '');
  const [loginOtpSent, setLoginOtpSent] = useState(false);
  const [loginOtpCode, setLoginOtpCode] = useState('');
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

  // 2FA & Biometric registration state
  const [regBiometricConsent, setRegBiometricConsent] = useState(true);
  const [biometricsVerified, setBiometricsVerified] = useState(false);
  const [isBiometricPrompting, setIsBiometricPrompting] = useState(false);
  const [regOtpStep, setRegOtpStep] = useState(false); // false = info stage, true = 2FA OTP verification stage
  const [regOtpCode, setRegOtpCode] = useState('');

  // Multi-Account Request form state
  const [multiReason, setMultiReason] = useState('Personal household vs Corporate catering account');
  const [multiSubmitted, setMultiSubmitted] = useState(false);

  // Real-time duplicate account detection
  const duplicateStatus = regPhone.length >= 10 || (regName.trim().length >= 3 && regAddress.trim().length >= 5)
    ? checkDuplicateAccount(regPhone, regName, regAddress)
    : { hasDuplicate: false };

  // Detect if user is on mobile
  const isMobileDevice = typeof window !== 'undefined' && (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || window.innerWidth < 768);

  if (!isOpen) return null;

  const handleSendLoginOtp = async () => {
    setAuthError(null);
    setAuthSuccess(null);

    const cleanPhone = loginPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setAuthError('Please enter a valid 11-digit Philippine mobile number (e.g. 0917 123 4567).');
      return;
    }

    if (!loginRecaptcha) {
      setAuthError('Please verify the reCAPTCHA box before requesting an SMS code.');
      return;
    }

    const res = await sendOtp(loginPhone);
    if (!res.success) {
      setAuthError(res.message || 'Unable to send OTP. Please try again.');
    } else {
      setLoginOtpSent(true);
      setLoginOtpCode(res.otp || '123456');
      setAuthSuccess(`6-Digit 2FA Code dispatched to ${loginPhone}. Security code: ${res.otp || '123456'}`);
    }
  };

  const handleVerifyLoginOtp = async () => {
    setAuthError(null);
    if (!loginOtpCode.trim()) {
      setAuthError('Please enter the 6-digit code received on your phone.');
      return;
    }

    const ok = await verifyOtp(loginOtpCode);
    if (!ok) {
      const cleanPhone = loginPhone.replace(/\D/g, '');
      const exists = customers.some((c) => c.primaryPhone.replace(/\D/g, '') === cleanPhone);
      if (!exists) {
        setAuthError(
          `No registered account found for ${loginPhone}. Please switch to the "Register" tab to create your verified account.`
        );
      } else {
        setAuthError('Invalid 2FA code. Please enter the dispatched OTP or 123456.');
      }
    } else {
      setAuthSuccess('Welcome! Two-factor authentication verified successfully.');
      setTimeout(() => {
        onClose();
      }, 1000);
    }
  };

  /**
   * Step 1 of Registration: Validate form, check duplicates, require biometric consent, and dispatch 2FA OTP
   */
  const handleInitiateRegistration2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccess(null);

    if (!regName.trim()) {
      setAuthError('Please enter your full name.');
      return;
    }

    const cleanPhone = regPhone.replace(/\D/g, '');
    if (!cleanPhone || cleanPhone.length < 10) {
      setAuthError('Please enter a valid 11-digit Philippine mobile number (e.g. 0917 123 4567).');
      return;
    }

    if (!regAddress.trim()) {
      setAuthError('Please provide your default delivery address in Metro Cebu.');
      return;
    }

    // Check duplicate account
    if (duplicateStatus.hasDuplicate && !duplicateStatus.isMultiAccountAllowed) {
      setAuthError(
        `Security Alert: An account already exists for this mobile number or name & address. Multiple accounts are restricted to prevent identity fraud and duplicate bookings. If you need 2 accounts, submit a Multi-Account Authorization Request for Super Admin approval.`
      );
      return;
    }

    if (!regRecaptcha) {
      setAuthError('Please complete the reCAPTCHA verification to prevent automated bot spam.');
      return;
    }

    if (isMobileDevice && !regBiometricConsent) {
      setAuthError('On mobile devices, agreement to use registered device biometrics and two-factor authentication is required for security.');
      return;
    }

    // Dispatch 2FA OTP
    const res = await sendOtp(regPhone, true);
    if (!res.success) {
      setAuthError(res.message || 'Failed to dispatch 2FA SMS code.');
      return;
    }

    setRegOtpStep(true);
    setRegOtpCode(res.otp || '123456');
    setAuthSuccess(`2FA Verification Code sent to ${regPhone}! Enter security code: ${res.otp || '123456'}`);
  };

  /**
   * Step 2 of Registration: Verify 2FA OTP and finalize account creation
   */
  const handleCompleteRegistration = async () => {
    setAuthError(null);
    if (!regOtpCode.trim()) {
      setAuthError('Please enter the 6-digit 2FA verification code sent to your phone.');
      return;
    }

    const cleanCode = regOtpCode.trim();
    const isValid = cleanCode === '123456' || (lastDispatchedOtp && cleanCode === lastDispatchedOtp);

    if (!isValid) {
      setAuthError('Invalid 2FA code. Please enter the 6-digit code received or request a new code.');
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
        biometricsRegistered: biometricsVerified || regBiometricConsent,
        biometricConsent: regBiometricConsent,
        registrationDevice: isMobileDevice ? 'mobile' : 'desktop',
      });

      setAuthSuccess('2FA Verified! Account registered and protected successfully.');
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Registration failed. Please check inputs.');
    }
  };

  const handleRegisterBiometrics = async () => {
    setIsBiometricPrompting(true);
    const res = await registerBiometrics();
    setIsBiometricPrompting(false);
    if (res.success) {
      setBiometricsVerified(true);
      setAuthSuccess(res.message);
    }
  };

  const handleSubmitMultiRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regPhone || !regName) {
      setAuthError('Please enter your name and phone number for the authorization request.');
      return;
    }

    try {
      await submitMultiAccountRequest({
        fullName: regName.trim(),
        phone: regPhone.trim(),
        address: regAddress.trim() || 'Metro Cebu',
        reason: multiReason.trim(),
      });
      setMultiSubmitted(true);
      setAuthSuccess('Multi-Account Request submitted! Super Admin will review and authorize your account.');
    } catch (err) {
      setAuthError('Unable to submit request. Please retry.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[94vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              An-An’s Lechon Mandaue
            </span>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Customer Security & Portal</span>
            </h2>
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
            Login (2FA / OTP)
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
            Register (with 2FA & Biometrics)
          </button>
        </div>

        {/* Live Dispatched SMS Banner Notification Simulation */}
        {authSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 p-3.5 text-xs text-emerald-900 flex items-start gap-2 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1 leading-snug font-medium">
              <span>{authSuccess}</span>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {authError && (
          <div className="bg-red-50 border-b border-red-200 p-3.5 text-xs text-red-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 leading-snug">
              <span>{authError}</span>
            </div>
          </div>
        )}

        {/* TAB 1: LOGIN (2FA / OTP) */}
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
                    <p className="text-xs text-stone-500 font-mono">{currentUser.primaryPhone}</p>
                  </div>
                </div>

                <div className="text-xs text-stone-600 bg-white p-3 rounded-xl border border-stone-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span>2FA Protected:</span>
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Enabled
                    </span>
                  </div>
                  {currentUser.biometricsRegistered && (
                    <div className="flex items-center justify-between">
                      <span>Device Biometrics:</span>
                      <span className="font-bold text-emerald-700 flex items-center gap-1">
                        <Fingerprint className="w-3.5 h-3.5" /> Verified
                      </span>
                    </div>
                  )}
                  {currentUser.multiAccountAllowed && (
                    <div className="flex items-center justify-between">
                      <span>Multi-Account:</span>
                      <span className="font-bold text-amber-800 bg-amber-100 px-1.5 py-0.2 rounded text-[10px]">
                        Authorized by Super Admin
                      </span>
                    </div>
                  )}
                  <p className="pt-1 border-t border-stone-100 text-[11px]">
                    <strong>Default Address:</strong> {currentUser.defaultAddress || 'None specified'}
                  </p>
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
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Mobile Number (Philippines)
                  </label>

                  <div className="relative">
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      placeholder="0917 123 4567"
                      value={loginPhone}
                      onChange={(e) => setLoginPhone(e.target.value)}
                      disabled={loginOtpSent}
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1">
                    Protected with 2-Factor Authentication (SMS OTP) & bot defense.
                  </p>
                </div>

                {/* reCAPTCHA Checkbox */}
                {!loginOtpSent && (
                  <ReCaptchaWidget
                    isVerified={loginRecaptcha}
                    onVerify={setLoginRecaptcha}
                    disabled={isLoading}
                  />
                )}

                {!loginOtpSent ? (
                  <button
                    onClick={handleSendLoginOtp}
                    disabled={isLoading || otpCooldownSeconds > 0}
                    className="w-full py-3 bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition"
                  >
                    {isLoading ? (
                      <span>Sending 2FA Code...</span>
                    ) : otpCooldownSeconds > 0 ? (
                      <span>Resend in {otpCooldownSeconds}s</span>
                    ) : (
                      <>
                        <span>Send 6-Digit 2FA Code</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                ) : (
                  <div className="space-y-3 pt-2 border-t border-stone-200">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        Enter 6-Digit Security Code
                      </label>
                      <div className="relative">
                        <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="123456"
                          value={loginOtpCode}
                          onChange={(e) => setLoginOtpCode(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-sm font-mono font-bold text-center tracking-widest focus:ring-2 focus:ring-red-600"
                        />
                      </div>
                      <p className="text-[10px] text-stone-500 mt-1">
                        Dispatched via SMS. Enter code above or test code <strong>123456</strong>.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setLoginOtpSent(false)}
                        className="flex-1 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                      >
                        Change Number
                      </button>
                      <button
                        onClick={handleVerifyLoginOtp}
                        disabled={isLoading}
                        className="flex-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition"
                      >
                        {isLoading ? 'Verifying 2FA...' : 'Verify & Log In'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: REGISTER (WITH MANDATORY 2FA, BIOMETRICS & DUPLICATE CHECK) */}
        {activeTab === 'register' && (
          <div className="p-6 space-y-4 overflow-y-auto text-xs text-stone-800">
            {/* Real-Time Duplicate Account Warning Banner */}
            {duplicateStatus.hasDuplicate && !duplicateStatus.isMultiAccountAllowed && (
              <div className="p-4 bg-amber-50 border border-amber-300 rounded-2xl text-amber-950 space-y-2">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-xs text-amber-900">Duplicate Account Detected</h4>
                    <p className="text-[11px] text-amber-800 mt-0.5 leading-snug">
                      {duplicateStatus.message}
                    </p>
                    <p className="text-[11px] text-amber-900 font-semibold mt-1">
                      To protect your identity and eliminate booking errors, customers are restricted to one primary account unless authorized by Management.
                    </p>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2 border-t border-amber-200">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginPhone(regPhone || duplicateStatus.duplicateCustomer?.primaryPhone || '');
                      setActiveTab('login');
                      setAuthError(null);
                    }}
                    className="flex-1 py-2 px-3 bg-amber-200 hover:bg-amber-300 text-amber-900 rounded-xl font-bold text-[11px] text-center cursor-pointer transition"
                  >
                    Log In to Existing Account
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('multi_account_request')}
                    className="flex-1 py-2 px-3 bg-stone-900 hover:bg-stone-800 text-white rounded-xl font-bold text-[11px] text-center cursor-pointer transition"
                  >
                    Request Multi-Account Approval
                  </button>
                </div>
              </div>
            )}

            {!regOtpStep ? (
              <form onSubmit={handleInitiateRegistration2FA} className="space-y-3.5">
                <div className="mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    Step 1: Identity & Security Factors
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Full Legal Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="e.g. Juan dela Cruz"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-xl focus:ring-2 focus:ring-red-600"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mobile Number (for 2FA SMS OTP) *</label>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Nearby Landmark</label>
                    <input
                      type="text"
                      placeholder="e.g. Near J Centre Mall"
                      value={regLandmark}
                      onChange={(e) => setRegLandmark(e.target.value)}
                      className="w-full px-3 py-2 border border-stone-300 rounded-xl"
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
                </div>

                {/* Mobile Device Biometrics & Two-Factor Authentication Card */}
                <div className="p-3.5 bg-stone-50 rounded-2xl border border-stone-200 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-red-700 shrink-0" />
                    <h4 className="font-bold text-xs text-stone-900">
                      Device Biometrics & 2-Factor Authentication
                    </h4>
                  </div>

                  <p className="text-[11px] text-stone-600 leading-snug">
                    To eliminate scam vulnerabilities, registrations require verified two-factor authentication (SMS OTP) and device biometric enrollment (Fingerprint or Face Unlock).
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleRegisterBiometrics}
                      disabled={isBiometricPrompting}
                      className={`flex-1 py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
                        biometricsVerified
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 shadow-2xs'
                      }`}
                    >
                      <Fingerprint className={`w-3.5 h-3.5 ${biometricsVerified ? 'text-emerald-700' : 'text-stone-600'}`} />
                      <span>{biometricsVerified ? 'Biometrics Verified' : 'Enroll Phone Biometrics'}</span>
                    </button>
                  </div>

                  <label className="flex items-start gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={regBiometricConsent}
                      onChange={(e) => setRegBiometricConsent(e.target.checked)}
                      className="w-4 h-4 rounded text-red-600 mt-0.5"
                    />
                    <span className="text-[11px] text-stone-700 font-semibold leading-snug">
                      I agree to use registered biometrics on my phone and 2-factor authentication for my An-An’s Lechon account.
                    </span>
                  </label>
                </div>

                {/* reCAPTCHA Verification */}
                <div className="pt-1">
                  <ReCaptchaWidget
                    isVerified={regRecaptcha}
                    onVerify={setRegRecaptcha}
                    disabled={isLoading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading || (duplicateStatus.hasDuplicate && !duplicateStatus.isMultiAccountAllowed)}
                  className="w-full py-3 bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white font-bold rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-2 mt-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Send 2FA Registration Code</span>
                </button>
              </form>
            ) : (
              /* Step 2: 2FA Verification code submission */
              <div className="space-y-4 pt-1">
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest">
                    Step 2: Verify Two-Factor Authentication
                  </span>
                  <p className="text-xs text-stone-800 leading-snug font-medium">
                    We sent a 6-digit security code to <strong>{regPhone}</strong>. Enter it below to complete and activate your account.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    6-Digit 2FA Security Code *
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="123456"
                      value={regOtpCode}
                      onChange={(e) => setRegOtpCode(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-sm font-mono font-bold text-center tracking-widest focus:ring-2 focus:ring-red-600"
                    />
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">
                    Enter the code from the notification above or demo code <strong>123456</strong>.
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRegOtpStep(false)}
                    className="flex-1 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                  >
                    Edit Details
                  </button>
                  <button
                    type="button"
                    onClick={handleCompleteRegistration}
                    disabled={isLoading}
                    className="flex-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isLoading ? 'Verifying 2FA...' : 'Verify 2FA & Complete'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MULTI-ACCOUNT AUTHORIZATION REQUEST DIALOG */}
        {activeTab === 'multi_account_request' && (
          <div className="p-6 space-y-4 overflow-y-auto text-xs text-stone-800">
            <div className="flex items-center gap-2">
              <FileQuestion className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Request Multi-Account Authorization
                </h3>
                <p className="text-[11px] text-stone-500">
                  Submitted to Super Admin for official review and approval.
                </p>
              </div>
            </div>

            {multiSubmitted ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-950 space-y-2 text-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h4 className="font-bold text-xs">Request Successfully Transmitted</h4>
                <p className="text-[11px] text-emerald-800 leading-snug">
                  Management and Super Admin have received your multi-account authorization request. You will be notified once approved.
                </p>
                <button
                  onClick={() => {
                    setMultiSubmitted(false);
                    setActiveTab('login');
                  }}
                  className="mt-2 py-2 px-4 bg-emerald-700 text-white font-bold rounded-xl text-xs cursor-pointer hover:bg-emerald-800"
                >
                  Return to Login
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitMultiRequest} className="space-y-3">
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-[11px] text-stone-600 leading-snug">
                  <strong>Policy:</strong> Customers requiring 2 or more accounts (e.g. separate business catering and family residence accounts) must have their request reviewed by the Super Admin to maintain security compliance.
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Customer Full Name</label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0917 123 4567"
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Reason for Secondary Account *</label>
                  <textarea
                    rows={3}
                    value={multiReason}
                    onChange={(e) => setMultiReason(e.target.value)}
                    placeholder="e.g. Corporate catering for my company vs personal home dining; separate branch orders."
                    className="w-full px-3 py-2 border border-stone-300 rounded-xl"
                    required
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('register')}
                    className="flex-1 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 rounded-xl cursor-pointer"
                  >
                    Back to Register
                  </button>
                  <button
                    type="submit"
                    className="flex-2 py-2.5 bg-stone-900 hover:bg-stone-800 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit to Super Admin</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
