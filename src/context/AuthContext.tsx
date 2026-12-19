import React, { createContext, useContext, useState, useEffect } from 'react';
import { CustomerProfile, UserRole, SavedAddress } from '../types';
import { db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface OtpRateLimitState {
  count: number;
  firstRequestTime: number;
}

interface AuthContextType {
  currentUser: CustomerProfile | null;
  activeRole: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  authReady: boolean;
  otpCooldownSeconds: number;
  setActiveRole: (role: UserRole) => void;
  sendOtp: (phone: string) => Promise<{ success: boolean; message?: string }>;
  verifyOtp: (code: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<CustomerProfile>) => Promise<void>;
  addSavedAddress: (address: Omit<SavedAddress, 'id'>) => Promise<void>;
  removeSavedAddress: (id: string) => Promise<void>;
  addAlternatePhone: (phone: string) => Promise<void>;
  removeAlternatePhone: (phone: string) => Promise<void>;
  setCustomerLoyalty: (customerId: string, isLoyal: boolean, notes?: string) => Promise<void>;
  registerCustomer: (data: {
    fullName: string;
    phone: string;
    address: string;
    landmark?: string;
    dateOfBirth?: string;
    occasionGreetingConsent?: boolean;
  }) => Promise<CustomerProfile>;
}

const DEFAULT_DEMO_USER: CustomerProfile = {
  id: 'cust-demo-cebu-01',
  fullName: 'Maria Santos',
  primaryPhone: '0917 123 4567',
  alternatePhones: ['0922 888 1234'],
  email: 'maria.santos@gmail.com',
  defaultAddress: 'Unit 402, AppleOne Tower, Cebu Business Park, Cebu City',
  savedAddresses: [
    {
      id: 'addr-1',
      label: 'Home / Condo',
      address: 'Unit 402, AppleOne Tower, Cebu Business Park, Cebu City',
      landmark: 'Near Ayala Center Cebu',
    },
    {
      id: 'addr-2',
      label: 'Party Venue / Family House',
      address: 'Lot 14 Block 3, North Town Homes, Cabancalan, Mandaue City',
      landmark: 'Gate 2 beside Clubhouse',
    },
  ],
  dateOfBirth: '1988-10-15',
  occasionGreetingConsent: true,
  isLoyalCustomer: true,
  loyaltyDesignatedBy: 'Mary Ann Seno',
  loyaltyDesignatedAt: '2026-01-10T10:00:00Z',
  loyaltyNotes: 'VIP Repeat customer for company annual parties and Christmas lechon.',
  orderCount: 5,
  createdAt: '2025-11-01T08:00:00Z',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<CustomerProfile | null>(() => {
    const saved = localStorage.getItem('anan_user');
    return saved ? JSON.parse(saved) : DEFAULT_DEMO_USER;
  });

  const [activeRole, setActiveRoleState] = useState<UserRole>(() => {
    const savedRole = localStorage.getItem('anan_active_role');
    return (savedRole as UserRole) || 'customer';
  });

  const [isLoading, setIsLoading] = useState(false);
  const [authReady] = useState(true);
  const [pendingPhone, setPendingPhone] = useState<string>('');
  const [otpCooldownSeconds, setOtpCooldownSeconds] = useState(0);

  // Rate limiting map: phone -> { count, firstRequestTime }
  const [rateLimits, setRateLimits] = useState<Record<string, OtpRateLimitState>>(() => {
    const saved = localStorage.getItem('anan_otp_rate_limits');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('anan_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('anan_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('anan_otp_rate_limits', JSON.stringify(rateLimits));
  }, [rateLimits]);

  // Countdown timer for cooldown
  useEffect(() => {
    if (otpCooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setOtpCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldownSeconds]);

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    localStorage.setItem('anan_active_role', role);
  };

  /**
   * Enforces client-side rate limiting: maximum 3 OTP requests per phone number
   * within a rolling 15-minute (900 seconds) window.
   */
  const sendOtp = async (phone: string): Promise<{ success: boolean; message?: string }> => {
    const cleanPhone = phone.replace(/\D/g, '');
    const now = Date.now();
    const fifteenMinutesMs = 15 * 60 * 1000;

    // Check rate limit for this number
    const currentLimit = rateLimits[cleanPhone];
    if (currentLimit) {
      const elapsed = now - currentLimit.firstRequestTime;
      if (elapsed < fifteenMinutesMs) {
        if (currentLimit.count >= 3) {
          const remainingMinutes = Math.ceil((fifteenMinutesMs - elapsed) / 60000);
          return {
            success: false,
            message: `Rate limit exceeded: Maximum 3 OTP requests per 15 minutes. Please wait ${remainingMinutes} minute(s) or use test number 0917 123 4567.`,
          };
        }
      }
    }

    setIsLoading(true);
    setPendingPhone(phone);

    // Update rate limits
    setRateLimits((prev) => {
      const prevLimit = prev[cleanPhone];
      if (!prevLimit || now - prevLimit.firstRequestTime >= fifteenMinutesMs) {
        return { ...prev, [cleanPhone]: { count: 1, firstRequestTime: now } };
      }
      return {
        ...prev,
        [cleanPhone]: { ...prevLimit, count: prevLimit.count + 1 },
      };
    });

    setOtpCooldownSeconds(60); // 60s cooldown before next send
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);
    return { success: true };
  };

  const verifyOtp = async (code: string): Promise<boolean> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    // Support realistic code or test code
    if (code.trim() === '123456' || code.trim().length === 6) {
      const existingUser: CustomerProfile = currentUser || {
        ...DEFAULT_DEMO_USER,
        primaryPhone: pendingPhone || DEFAULT_DEMO_USER.primaryPhone,
      };

      setCurrentUser(existingUser);
      setIsLoading(false);
      return true;
    }

    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
    setActiveRole('customer');
    localStorage.removeItem('anan_user');
  };

  const updateProfile = async (updates: Partial<CustomerProfile>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);

    try {
      if (db && currentUser.id) {
        await setDoc(doc(db, 'customers', currentUser.id), updated, { merge: true });
      }
    } catch {
      // Local fallback
    }
  };

  const addSavedAddress = async (address: Omit<SavedAddress, 'id'>) => {
    if (!currentUser) return;
    const newAddr: SavedAddress = {
      ...address,
      id: `addr-${Date.now()}`,
    };
    const updatedAddresses = [...currentUser.savedAddresses, newAddr];
    await updateProfile({ savedAddresses: updatedAddresses });
  };

  const removeSavedAddress = async (id: string) => {
    if (!currentUser) return;
    const updated = currentUser.savedAddresses.filter((a) => a.id !== id);
    await updateProfile({ savedAddresses: updated });
  };

  const addAlternatePhone = async (phone: string) => {
    if (!currentUser || currentUser.alternatePhones.includes(phone)) return;
    const updated = [...currentUser.alternatePhones, phone];
    await updateProfile({ alternatePhones: updated });
  };

  const removeAlternatePhone = async (phone: string) => {
    if (!currentUser) return;
    const updated = currentUser.alternatePhones.filter((p) => p !== phone);
    await updateProfile({ alternatePhones: updated });
  };

  const setCustomerLoyalty = async (customerId: string, isLoyal: boolean, notes?: string) => {
    if (currentUser && currentUser.id === customerId) {
      await updateProfile({
        isLoyalCustomer: isLoyal,
        loyaltyNotes: notes,
        loyaltyDesignatedBy: activeRole === 'super_admin' ? 'Super Admin' : 'Operations Manager',
        loyaltyDesignatedAt: new Date().toISOString(),
      });
    }
  };

  const registerCustomer = async (data: {
    fullName: string;
    phone: string;
    address: string;
    landmark?: string;
    dateOfBirth?: string;
    occasionGreetingConsent?: boolean;
  }): Promise<CustomerProfile> => {
    const newCustomer: CustomerProfile = {
      id: `cust-${Date.now()}`,
      fullName: data.fullName,
      primaryPhone: data.phone,
      alternatePhones: [],
      email: '',
      defaultAddress: data.address,
      savedAddresses: [
        {
          id: `addr-${Date.now()}`,
          label: 'Primary Delivery Address',
          address: data.address,
          landmark: data.landmark,
        },
      ],
      dateOfBirth: data.dateOfBirth,
      occasionGreetingConsent: data.occasionGreetingConsent ?? true,
      isLoyalCustomer: false,
      orderCount: 0,
      createdAt: new Date().toISOString(),
    };

    setCurrentUser(newCustomer);
    try {
      if (db) {
        await setDoc(doc(db, 'customers', newCustomer.id), newCustomer);
      }
    } catch {
      // Local fallback
    }
    return newCustomer;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        isAuthenticated: !!currentUser,
        isLoading,
        authReady,
        otpCooldownSeconds,
        setActiveRole,
        sendOtp,
        verifyOtp,
        logout,
        updateProfile,
        addSavedAddress,
        removeSavedAddress,
        addAlternatePhone,
        removeAlternatePhone,
        setCustomerLoyalty,
        registerCustomer,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
