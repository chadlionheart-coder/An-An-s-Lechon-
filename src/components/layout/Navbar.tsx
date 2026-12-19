import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { User, MapPin, Clock } from 'lucide-react';

interface NavbarProps {
  onOpenCart: () => void;
  onOpenProfile: () => void;
  onOpenOrders: () => void;
  onOpenAuth: () => void;
  onStartOrder: () => void;
  activeSection: string;
  onNavigate: (section: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenProfile,
  onOpenOrders,
  onOpenAuth,
  onStartOrder,
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const { cartCount } = useOrders();

  // Live Philippine / Cebu standard time clock
  const [currentDate, setCurrentDate] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Manila',
  });

  const formattedTime = currentDate.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Manila',
  });

  return (
    <header className="sticky top-0 z-50 w-full max-w-full backdrop-blur-md bg-white/95 border-b border-stone-200/90 shadow-2xs transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 sm:h-20 flex items-center justify-between gap-6 w-full">
        {/* Zone 1: Brand Lockup */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 shrink-0 text-left cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-700 via-red-800 to-amber-700 flex items-center justify-center shadow-sm shadow-red-950/20 text-white font-black text-xl tracking-tight ring-1 ring-white/60 group-hover:scale-105 transition-transform shrink-0">
            A
          </div>
          <div className="min-w-0">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-stone-950 group-hover:text-red-700 transition-colors leading-none block">
              An-An’s Lechon
            </span>
            <p className="text-[11px] sm:text-xs text-stone-500 font-semibold tracking-wide mt-0.5 truncate hidden sm:block">
              Mandaue City, Cebu · Native Wood Roasting
            </p>
          </div>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-xs sm:text-sm font-bold text-stone-600">
          <button
            onClick={() => onNavigate('menu')}
            className="py-1 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Menu & Ordering
          </button>
          <button
            onClick={() => onNavigate('wood_roasted')}
            className="py-1 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Heritage
          </button>
          <button
            onClick={() => onNavigate('metro_cebu')}
            className="py-1 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            Delivery & Pit
          </button>
          <button
            onClick={onOpenOrders}
            className="flex items-center gap-1.5 py-1 text-stone-600 hover:text-red-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>Track Orders</span>
          </button>
        </nav>

        {/* Zone 3: Actions (Clean Date/Time, Register/Account, Order Now) */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Live Date & Time */}
          <div className="hidden xl:flex items-center gap-1.5 text-stone-500 text-xs font-medium whitespace-nowrap border-r border-stone-200 pr-3">
            <Clock className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span>{formattedDate} · {formattedTime}</span>
          </div>

          {/* Mobile Track Orders Icon */}
          <button
            onClick={onOpenOrders}
            className="lg:hidden flex items-center justify-center p-2 rounded-xl text-stone-700 bg-stone-100 hover:bg-stone-200 hover:text-red-700 transition cursor-pointer border border-stone-200"
            title="Track Orders"
          >
            <MapPin className="w-4 h-4 text-red-700" />
          </button>

          {/* Register or Account Button */}
          <button
            onClick={currentUser ? onOpenProfile : onOpenAuth}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 whitespace-nowrap ${
              currentUser
                ? 'bg-stone-100 hover:bg-stone-200 text-stone-900 border border-stone-200'
                : 'bg-stone-900 hover:bg-stone-800 text-white shadow-xs'
            }`}
          >
            <User className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            <span>{currentUser ? `Account (${currentUser.fullName.split(' ')[0]})` : 'REGISTER / LOGIN'}</span>
            {cartCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-red-700 text-white text-[10px] font-bold">
                {cartCount}
              </span>
            )}
          </button>

          {/* Primary Action: Order Now */}
          <button
            onClick={onStartOrder}
            className="flex items-center gap-1.5 bg-red-700 hover:bg-red-800 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <span>Order Now</span>
          </button>
        </div>
      </div>
    </header>
  );
};
