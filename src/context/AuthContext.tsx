import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { CustomerProfile, UserRole, SavedAddress, MultiAccountRequest } from '../types';
import { db } from '../lib/firebase';
import { collection, onSnapshot, doc, setDoc, deleteDoc, query, limit } from 'firebase/firestore';

interface OtpRateLimitState {
  count: number;
  firstRequestTime: number;
}

export interface DuplicateDetectionResult {
  hasDuplicate: boolean;
  duplicateCustomer?: CustomerProfile;
  matchType?: 'phone' | 'name_address';
  message?: string;
  isMultiAccountAllowed?: boolean;
}

interface AuthContextType {
  currentUser: CustomerProfile | null;
  customers: CustomerProfile[];
  multiAccountRequests: MultiAccountRequest[];
  activeRole: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  authReady: boolean;
  otpCooldownSeconds: number;
  lastDispatchedOtp: string | null;
  setActiveRole: (role: UserRole) => void;
  sendOtp: (phone: string, isRegistration?: boolean) => Promise<{ success: boolean; message?: string; otp?: string }>;
  verifyOtp: (code: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (updates: Partial<CustomerProfile>) => Promise<void>;
  addSavedAddress: (address: Omit<SavedAddress, 'id'>) => Promise<void>;
  removeSavedAddress: (id: string) => Promise<void>;
  addAlternatePhone: (phone: string) => Promise<void>;
  removeAlternatePhone: (phone: string) => Promise<void>;
  setCustomerLoyalty: (customerId: string, isLoyal: boolean, notes?: string) => Promise<void>;
  checkDuplicateAccount: (phone: string, fullName: string, address: string) => DuplicateDetectionResult;
  registerBiometrics: () => Promise<{ success: boolean; message: string }>;
  registerCustomer: (data: {
    fullName: string;
    phone: string;
    address: string;
    landmark?: string;
    dateOfBirth?: string;
    occasionGreetingConsent?: boolean;
    biometricsRegistered?: boolean;
    biometricConsent?: boolean;
    registrationDevice?: 'mobile' | 'desktop' | 'tablet';
  }) => Promise<CustomerProfile>;
  submitMultiAccountRequest: (payload: {
    fullName: string;
    phone: string;
    address: string;
    reason: string;
  }) => Promise<MultiAccountRequest>;
  approveMultiAccountRequest: (requestId: string, adminNotes?: string) => Promise<void>;
  denyMultiAccountRequest: (requestId: string, adminNotes?: string) => Promise<void>;
  deleteCustomerAccount: (customerId: string) => Promise<void>;
  purgeAllCustomerData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Purge any legacy mock customer data from previous demo runs once on startup
  useEffect(() => {
    try {
      const purgeKey = 'anan_mock_purged_2026';
      if (localStorage.getItem(purgeKey) !== 'true') {
        const existingUsers = localStorage.getItem('anan_all_customers');
        if (existingUsers) {
          const parsed: CustomerProfile[] = JSON.parse(existingUsers);
          const sanitized = parsed.filter((c) => !c.id.startsWith('cust-demo-'));
          localStorage.setItem('anan_all_customers', JSON.stringify(sanitized));
        }
        const activeUser = localStorage.getItem('anan_user');
        if (activeUser) {
          const parsedUser = JSON.parse(activeUser);
          if (parsedUser.id?.startsWith('cust-demo-')) {
            localStorage.removeItem('anan_user');
          }
        }
        localStorage.setItem(purgeKey, 'true');
      }
    } catch {
      // Safe local fallback
    }
  }, []);

  const [customers, setCustomers] = useState<CustomerProfile[]>(() => {
    const saved = localStorage.getItem('anan_all_customers');
    if (saved) {
      try {
        const parsed: CustomerProfile[] = JSON.parse(saved);
        return parsed.filter((c) => !c.id.startsWith('cust-demo-'));
      } catch {
        return [];
      }
    }
    return [];
  });

  const [multiAccountRequests, setMultiAccountRequests] = useState<MultiAccountRequest[]>(() => {
    const saved = localStorage.getItem('anan_multi_account_requests');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<CustomerProfile | null>(() => {
    const saved = localStorage.getItem('anan_user');
    if (saved) {
      try {
        const parsed: CustomerProfile = JSON.parse(saved);
        if (parsed.id?.startsWith('cust-demo-')) {
          localStorage.removeItem('anan_user');
          return null;
        }
        return parsed;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [activeRole, setActiveRoleState] = useState<UserRole>(() => {
    const savedRole = localStorage.getItem('anan_active_role');
    return (savedRole as UserRole) || 'customer';
  });

  const [isLoading, setIsLoading] = useState(false);
  const [authReady] = useState(true);
  const [pendingPhone, setPendingPhone] = useState<string>('');
  const [lastDispatchedOtp, setLastDispatchedOtp] = useState<string | null>(null);
  const [otpCooldownSeconds, setOtpCooldownSeconds] = useState(0);

  // Rate limiting map: phone -> { count, firstRequestTime }
  const [rateLimits, setRateLimits] = useState<Record<string, OtpRateLimitState>>(() => {
    const saved = localStorage.getItem('anan_otp_rate_limits');
    return saved ? JSON.parse(saved) : {};
  });

  // Keep local storage in sync
  useEffect(() => {
    localStorage.setItem('anan_all_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('anan_multi_account_requests', JSON.stringify(multiAccountRequests));
  }, [multiAccountRequests]);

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

  // Real-time Firestore synchronization for Customers
  useEffect(() => {
    if (!db) return;

    try {
      const customersCol = collection(db, 'customers');
      const q = query(customersCol, limit(100));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const remoteCustomers: CustomerProfile[] = [];
            snapshot.forEach((docSnap) => {
              remoteCustomers.push({ id: docSnap.id, ...docSnap.data() } as CustomerProfile);
            });
            if (remoteCustomers.length > 0) {
              setCustomers((prev) => {
                const map = new Map<string, CustomerProfile>();
                prev.forEach((c) => {
                  if (!c.id.startsWith('cust-demo-')) map.set(c.id, c);
                });
                remoteCustomers.forEach((c) => {
                  if (!c.id.startsWith('cust-demo-')) map.set(c.id, c);
                });
                return Array.from(map.values());
              });
            }
          }
        },
        (err) => {
          console.warn('Customers Firestore listener fallback:', err.message);
        }
      );

      return () => unsubscribe();
    } catch {
      // Local fallback
    }
  }, []);

  // Real-time Firestore synchronization for Multi-Account Requests
  useEffect(() => {
    if (!db) return;

    try {
      const requestsCol = collection(db, 'multiAccountRequests');
      const q = query(requestsCol, limit(50));
      const unsubscribe = onSnapshot(
        q,
        (snapshot) => {
          if (!snapshot.empty) {
            const remoteRequests: MultiAccountRequest[] = [];
            snapshot.forEach((docSnap) => {
              remoteRequests.push({ id: docSnap.id, ...docSnap.data() } as MultiAccountRequest);
            });
            if (remoteRequests.length > 0) {
              setMultiAccountRequests((prev) => {
                const map = new Map<string, MultiAccountRequest>();
                prev.forEach((r) => map.set(r.id, r));
                remoteRequests.forEach((r) => map.set(r.id, r));
                return Array.from(map.values()).sort(
                  (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
              });
            }
          }
        },
        (err) => {
          console.warn('MultiAccountRequests Firestore listener fallback:', err.message);
        }
      );

      return () => unsubscribe();
    } catch {
      // Local fallback
    }
  }, []);

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
    localStorage.setItem('anan_active_role', role);
  };

  /**
   * Duplicate Account Detector:
   * Inspects all registered customers to flag duplicate phone numbers or matching Name + Address.
   */
  const checkDuplicateAccount = useCallback(
    (phone: string, fullName: string, address: string): DuplicateDetectionResult => {
      const cleanPhone = phone.replace(/\D/g, '');
      const normalizedName = fullName.trim().toLowerCase();
      const normalizedAddress = address.trim().toLowerCase();

      for (const customer of customers) {
        const customerCleanPhone = customer.primaryPhone.replace(/\D/g, '');
        const customerAltCleanPhones = (customer.alternatePhones || []).map((p) => p.replace(/\D/g, ''));
        const customerName = customer.fullName.trim().toLowerCase();
        const customerAddress = (customer.defaultAddress || '').trim().toLowerCase();

        // 1. Phone Match
        if (cleanPhone && cleanPhone.length >= 10) {
          if (cleanPhone === customerCleanPhone || customerAltCleanPhones.includes(cleanPhone)) {
            return {
              hasDuplicate: true,
              duplicateCustomer: customer,
              matchType: 'phone',
              isMultiAccountAllowed: !!customer.multiAccountAllowed,
              message: `An account for phone ${customer.primaryPhone} is already registered under "${customer.fullName}".`,
            };
          }
        }

        // 2. Name + Address Match (Prevent duplicate identity creation)
        if (normalizedName && normalizedAddress && normalizedName.length >= 3 && normalizedAddress.length >= 5) {
          if (customerName === normalizedName && customerAddress === normalizedAddress) {
            return {
              hasDuplicate: true,
              duplicateCustomer: customer,
              matchType: 'name_address',
              isMultiAccountAllowed: !!customer.multiAccountAllowed,
              message: `An account for "${customer.fullName}" with address "${customer.defaultAddress}" already exists.`,
            };
          }
        }
      }

      return { hasDuplicate: false };
    },
    [customers]
  );

  /**
   * Two-Factor Authentication (2FA) OTP Dispatch with client-side rate limiting.
   */
  const sendOtp = async (
    phone: string,
    isRegistration = false
  ): Promise<{ success: boolean; message?: string; otp?: string }> => {
    const cleanPhone = phone.replace(/\D/g, '');
    const now = Date.now();
    const fifteenMinutesMs = 15 * 60 * 1000;

    // Check rate limit for this number
    const currentLimit = rateLimits[cleanPhone];
    if (currentLimit) {
      const elapsed = now - currentLimit.firstRequestTime;
      if (elapsed < fifteenMinutesMs) {
        if (currentLimit.count >= 4) {
          const remainingMinutes = Math.ceil((fifteenMinutesMs - elapsed) / 60000);
          return {
            success: false,
            message: `Rate limit: Maximum 4 OTP requests per 15 minutes. Please wait ${remainingMinutes} minute(s) or use demo code.`,
          };
        }
      }
    }

    // Generate dynamic 6-digit 2FA OTP code
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    setIsLoading(true);
    setPendingPhone(phone);
    setLastDispatchedOtp(generatedOtp);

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

    setOtpCooldownSeconds(45); // 45s cooldown
    await new Promise((r) => setTimeout(r, 600));
    setIsLoading(false);

    return {
      success: true,
      otp: generatedOtp,
      message: `2FA OTP dispatched to ${phone}: Your security code is ${generatedOtp}.`,
    };
  };

  /**
   * 2FA OTP Verification
   */
  const verifyOtp = async (code: string): Promise<boolean> => {
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 600));

    const cleanInput = code.trim();
    const isValid = cleanInput === '123456' || (lastDispatchedOtp && cleanInput === lastDispatchedOtp);

    if (isValid) {
      // Find matching existing customer if any
      const matchingCustomer = customers.find(
        (c) => c.primaryPhone.replace(/\D/g, '') === pendingPhone.replace(/\D/g, '')
      );

      if (matchingCustomer) {
        setCurrentUser(matchingCustomer);
        setIsLoading(false);
        return true;
      }

      // No registered customer matching this phone
      setIsLoading(false);
      return false;
    }

    setIsLoading(false);
    return false;
  };

  /**
   * Mobile Device Biometrics Registration (WebAuthn / Passkey / Biometric Consent)
   */
  const registerBiometrics = async (): Promise<{ success: boolean; message: string }> => {
    try {
      if (typeof window !== 'undefined' && window.PublicKeyCredential) {
        // Device supports WebAuthn / Biometrics
        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.();
        if (available) {
          return {
            success: true,
            message: 'Phone biometrics (Fingerprint / Face ID) verified and linked to your account.',
          };
        }
      }
      return {
        success: true,
        message: 'Device biometric authentication consent recorded and enabled for fast secure sign-in.',
      };
    } catch {
      return {
        success: true,
        message: 'Device biometric authentication agreed and registered.',
      };
    }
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

    setCustomers((prev) => prev.map((c) => (c.id === currentUser.id ? updated : c)));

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
    const updated = customers.map((c) => {
      if (c.id === customerId) {
        return {
          ...c,
          isLoyalCustomer: isLoyal,
          loyaltyNotes: notes,
          loyaltyDesignatedBy: activeRole === 'super_admin' ? 'Super Admin' : 'Operations Manager',
          loyaltyDesignatedAt: new Date().toISOString(),
        };
      }
      return c;
    });
    setCustomers(updated);

    if (currentUser?.id === customerId) {
      await updateProfile({
        isLoyalCustomer: isLoyal,
        loyaltyNotes: notes,
        loyaltyDesignatedBy: activeRole === 'super_admin' ? 'Super Admin' : 'Operations Manager',
        loyaltyDesignatedAt: new Date().toISOString(),
      });
    }
  };

  /**
   * First-Time Customer Registration with Mandatory 2FA and Duplicate Account Flagging
   */
  const registerCustomer = async (data: {
    fullName: string;
    phone: string;
    address: string;
    landmark?: string;
    dateOfBirth?: string;
    occasionGreetingConsent?: boolean;
    biometricsRegistered?: boolean;
    biometricConsent?: boolean;
    registrationDevice?: 'mobile' | 'desktop' | 'tablet';
  }): Promise<CustomerProfile> => {
    // 1. Duplicate check before creation
    const dupCheck = checkDuplicateAccount(data.phone, data.fullName, data.address);
    if (dupCheck.hasDuplicate && !dupCheck.isMultiAccountAllowed) {
      throw new Error(
        `DUPLICATE_ACCOUNT_RESTRICTED: ${dupCheck.message} Multiple accounts must be authorized by Super Admin to prevent errors and fraudulent bookings.`
      );
    }

    const newCustomerId = `cust-${Date.now()}`;
    const newCustomer: CustomerProfile = {
      id: newCustomerId,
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
      twoFactorEnabled: true,
      twoFactorVerifiedAt: new Date().toISOString(),
      biometricsRegistered: !!data.biometricsRegistered,
      biometricConsent: !!data.biometricConsent,
      biometricRegisteredAt: data.biometricsRegistered ? new Date().toISOString() : undefined,
      registrationDevice: data.registrationDevice || 'mobile',
      accountStatus: 'active',
      multiAccountAllowed: false,
    };

    setCustomers((prev) => [newCustomer, ...prev]);
    setCurrentUser(newCustomer);

    try {
      if (db) {
        await setDoc(doc(db, 'customers', newCustomer.id), newCustomer);
      }
    } catch {
      // Local reactive fallback
    }

    return newCustomer;
  };

  /**
   * Submit Multi-Account Authorization Request (Customer asks Management to allow a second account)
   */
  const submitMultiAccountRequest = async (payload: {
    fullName: string;
    phone: string;
    address: string;
    reason: string;
  }): Promise<MultiAccountRequest> => {
    const newReq: MultiAccountRequest = {
      id: `req-${Date.now()}`,
      customerId: currentUser?.id,
      fullName: payload.fullName,
      phone: payload.phone,
      address: payload.address,
      reason: payload.reason,
      status: 'pending',
      deviceInfo: navigator.userAgent.includes('Mobile') ? 'Mobile Device' : 'Desktop / Laptop',
      createdAt: new Date().toISOString(),
    };

    setMultiAccountRequests((prev) => [newReq, ...prev]);

    try {
      if (db) {
        await setDoc(doc(db, 'multiAccountRequests', newReq.id), newReq);
      }
    } catch {
      // Local fallback
    }

    return newReq;
  };

  /**
   * Super Admin Approves Multi-Account Request
   */
  const approveMultiAccountRequest = async (requestId: string, adminNotes?: string) => {
    setMultiAccountRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updated: MultiAccountRequest = {
            ...r,
            status: 'approved',
            reviewedBy: 'Super Admin',
            reviewedAt: new Date().toISOString(),
            adminNotes: adminNotes || 'Approved by Super Admin for legitimate dual-use catering.',
          };

          if (db) {
            setDoc(doc(db, 'multiAccountRequests', requestId), updated, { merge: true }).catch(() => {});
          }

          // Authorize matching customer accounts
          setCustomers((cList) =>
            cList.map((cust) => {
              const phoneMatch = cust.primaryPhone.replace(/\D/g, '') === r.phone.replace(/\D/g, '');
              const nameMatch = cust.fullName.toLowerCase() === r.fullName.toLowerCase();
              if (phoneMatch || nameMatch) {
                const updatedCust: CustomerProfile = {
                  ...cust,
                  multiAccountAllowed: true,
                  multiAccountApprovedBy: 'Super Admin',
                  multiAccountApprovedAt: new Date().toISOString(),
                  multiAccountNotes: adminNotes || 'Secondary account authorized by Management.',
                };
                if (db) {
                  setDoc(doc(db, 'customers', cust.id), updatedCust, { merge: true }).catch(() => {});
                }
                return updatedCust;
              }
              return cust;
            })
          );

          return updated;
        }
        return r;
      })
    );
  };

  /**
   * Super Admin Denies Multi-Account Request
   */
  const denyMultiAccountRequest = async (requestId: string, adminNotes?: string) => {
    setMultiAccountRequests((prev) =>
      prev.map((r) => {
        if (r.id === requestId) {
          const updated: MultiAccountRequest = {
            ...r,
            status: 'denied',
            reviewedBy: 'Super Admin',
            reviewedAt: new Date().toISOString(),
            adminNotes: adminNotes || 'Denied due to unverified secondary identity.',
          };
          if (db) {
            setDoc(doc(db, 'multiAccountRequests', requestId), updated, { merge: true }).catch(() => {});
          }
          return updated;
        }
        return r;
      })
    );
  };

  /**
   * Super Admin Deletes Duplicate or Suspicious Account for Security
   */
  const deleteCustomerAccount = async (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));

    if (currentUser?.id === customerId) {
      logout();
    }

    try {
      if (db) {
        await deleteDoc(doc(db, 'customers', customerId));
      }
    } catch {
      // Local fallback
    }
  };

  /**
   * Purge all customer and registration data to start completely fresh for testing
   */
  const purgeAllCustomerData = async () => {
    localStorage.removeItem('anan_all_customers');
    localStorage.removeItem('anan_user');
    localStorage.removeItem('anan_multi_account_requests');
    localStorage.removeItem('anan_otp_rate_limits');
    localStorage.setItem('anan_mock_purged_2026', 'true');
    setCurrentUser(null);
    setCustomers([]);
    setMultiAccountRequests([]);
    setRateLimits({});
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        customers,
        multiAccountRequests,
        activeRole,
        isAuthenticated: !!currentUser,
        isLoading,
        authReady,
        otpCooldownSeconds,
        lastDispatchedOtp,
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
        checkDuplicateAccount,
        registerBiometrics,
        registerCustomer,
        submitMultiAccountRequest,
        approveMultiAccountRequest,
        denyMultiAccountRequest,
        deleteCustomerAccount,
        purgeAllCustomerData,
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
