import React, { useState, useEffect } from 'react';
import { Flame, Zap, MapPin, CheckCircle2, ShieldCheck, ArrowRight, PhoneCall, ShoppingBag } from 'lucide-react';
import { BUSINESS_INFO, CEBU_DELIVERY_ZONES } from '../../services/seedData';
import { Product } from '../../types';
import { MenuCatalog } from './MenuCatalog';

export type TrustTab = 'menu' | 'wood_roasted' | 'rush_capable' | 'metro_cebu';

interface CraftsmanshipTrustSectionProps {
  onStartOrder: () => void;
  onQuickOrder?: (product: Product) => void;
  activeTab?: TrustTab;
  onTabChange?: (tab: TrustTab) => void;
}

export const CraftsmanshipTrustSection: React.FC<CraftsmanshipTrustSectionProps> = ({
  onStartOrder,
  onQuickOrder,
  activeTab: externalActiveTab,
  onTabChange,
}) => {
  const [internalActiveTab, setInternalActiveTab] = useState<TrustTab>('menu');
  const activeTab = externalActiveTab !== undefined ? externalActiveTab : internalActiveTab;

  const handleTabClick = (tab: TrustTab) => {
    if (onTabChange) {
      onTabChange(tab);
    } else {
      setInternalActiveTab(tab);
    }
  };

  return (
    <section id="menu-and-ordering" className="py-14 bg-stone-900 text-white border-t border-b border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
            Cebu Lechon Hub & Roasting Heritage
          </span>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Official Menu, Roasting Craft & Metro Delivery
          </h2>
          <p className="text-xs sm:text-sm text-stone-400">
            Select a tab below to explore our whole lechon sizes and fiesta packages, authentic charcoal pit heritage, or delivery coverage.
          </p>
        </div>

        {/* 4 Interactive Tabs: Menu & Ordering incorporated right here on the One Page */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 max-w-3xl mx-auto">
          <button
            type="button"
            onClick={() => handleTabClick('menu')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
              activeTab === 'menu'
                ? 'bg-red-700 text-white border-red-500 shadow-lg shadow-red-950/40 ring-2 ring-red-400/30'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span>Menu & Ordering</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabClick('wood_roasted')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
              activeTab === 'wood_roasted'
                ? 'bg-red-700 text-white border-red-500 shadow-lg shadow-red-950/40 ring-2 ring-red-400/30'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Wood-Roasted</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabClick('rush_capable')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
              activeTab === 'rush_capable'
                ? 'bg-red-700 text-white border-red-500 shadow-lg shadow-red-950/40 ring-2 ring-red-400/30'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-400" />
            <span>Rush Capable</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabClick('metro_cebu')}
            className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
              activeTab === 'metro_cebu'
                ? 'bg-red-700 text-white border-red-500 shadow-lg shadow-red-950/40 ring-2 ring-red-400/30'
                : 'bg-stone-800/90 text-stone-300 border-stone-700 hover:bg-stone-800 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4 text-amber-400" />
            <span>Metro Cebu & Pit</span>
          </button>
        </div>

        {/* Tab 1 Content: Menu & Ordering Catalog */}
        {activeTab === 'menu' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-stone-200 text-stone-900">
            <MenuCatalog
              onQuickOrder={onQuickOrder || (() => onStartOrder())}
              onStartOrder={onStartOrder}
            />
          </div>
        )}

        {/* Tab 2 Content: Wood-Roasted Heritage */}
        {activeTab === 'wood_roasted' && (
          <div className="bg-stone-950/70 rounded-3xl border border-stone-800 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800 text-amber-300 text-xs font-bold">
                <Flame className="w-3.5 h-3.5 text-amber-400" />
                <span>100% Native Wood Charcoal Roasting</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Slow-Roasted Over Natural Charcoal for Glassy Crackling Skin
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                At our Mandaue City kitchen, we never cut corners with electric or gas ovens. Every whole pig is carefully spun by hand over natural wood charcoal and seasoned native hardwood for 4 to 5 hours, achieving an irreplaceable smoky aroma and paper-thin crispness that stays crunchy for hours.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-2 bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-stone-300">
                    Stuffed with aromatic native lemongrass, crushed garlic & spring onions
                  </span>
                </div>
                <div className="flex items-start gap-2 bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-stone-300">
                    Zero artificial food coloring, MSG, or chemical tenderizers
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5">
              <div className="aspect-4/3 rounded-2xl overflow-hidden border border-amber-500/30 shadow-lg relative bg-stone-900">
                <img
                  src="/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg"
                  alt="Authentic Cebu Lechon Wood Roasted"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-xs text-white font-bold">
                  Mandaue Open-Fire Roasting Facility
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3 Content: Rush Capable */}
        {activeTab === 'rush_capable' && (
          <div className="bg-stone-950/70 rounded-3xl border border-stone-800 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="md:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800 text-amber-300 text-xs font-bold">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Fast-Track Same-Day Roasting</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Emergency Rush Orders Accommodated with 4 to 6 Hours Lead Time
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                Last-minute VIP visitor? Unexpected gathering? An-An’s Lechon maintains dedicated rapid-fire charcoal pits and fresh native pig stocks to accommodate same-day rush bookings throughout Metro Cebu.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-start gap-2 bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-stone-300">
                    100% full downpayment via GCash / Bank secures instant pit slot
                  </span>
                </div>
                <div className="flex items-start gap-2 bg-stone-900/80 p-3 rounded-xl border border-stone-800">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="text-xs text-stone-300">
                    Priority dispatch hotline & direct Viber kitchen tracking
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 bg-stone-900/90 p-5 rounded-2xl border border-stone-800 space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400" />
                <h4 className="text-sm font-bold text-white">Rush Roasting Protocol</h4>
              </div>
              <ul className="text-xs text-stone-300 space-y-2 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold">1.</span>
                  <span>Select <strong>Emergency Rush</strong> in the checkout wizard.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold">2.</span>
                  <span>Submit GCash or Bank payment proof immediately.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-400 font-bold">3.</span>
                  <span>Staff confirms pit queue within 10 minutes and begins open-fire spit roast.</span>
                </li>
              </ul>
              <div className="pt-2 border-t border-stone-800">
                <a
                  href={`tel:${BUSINESS_INFO.primaryCallNumber.replace(/\s+/g, '')}`}
                  className="flex items-center justify-center gap-2 w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call Rush Hotline: {BUSINESS_INFO.primaryCallNumber}</span>
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4 Content: Metro Cebu & Pit */}
        {activeTab === 'metro_cebu' && (
          <div className="bg-stone-950/70 rounded-3xl border border-stone-800 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start shadow-xl">
            <div className="md:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-800 text-amber-300 text-xs font-bold">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                <span>Metro Cebu Delivery & Pick-up Coverage</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                Delivered Piping Hot in Thermal Lechon Crates
              </h3>
              <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
                We deliver to key event venues, private residences, and business offices across Metro Cebu. Whole lechons are secured on pristine banana leaves inside heavy-duty crates to retain crackling crunch from our pit to your table.
              </p>

              <div className="bg-stone-900/80 p-4 rounded-2xl border border-stone-800 space-y-2">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-xs text-white">Free Direct Kitchen Pick-up:</strong>
                    <p className="text-xs text-stone-400 mt-0.5">{BUSINESS_INFO.location}</p>
                    <p className="text-[11px] text-amber-400 mt-1 font-semibold">{BUSINESS_INFO.operatingHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-6 bg-stone-900/90 p-5 rounded-2xl border border-stone-800 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                Delivery Zones & Dispatch Rates
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {CEBU_DELIVERY_ZONES.map((zone, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-stone-950/80 border border-stone-800 flex items-center justify-between"
                  >
                    <span className="font-semibold text-stone-300">{zone.city}</span>
                    <span className="font-mono font-bold text-amber-400">
                      {zone.baseFee === 0 ? 'FREE' : `₱${zone.baseFee}`}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-stone-400 pt-1">
                Dispatched via Grab, Lalamove, Maxim, or dedicated store delivery van.
              </p>
            </div>
          </div>
        )}

        {/* Section Bottom CTA */}
        <div className="pt-4 flex items-center justify-center">
          <button
            type="button"
            onClick={onStartOrder}
            className="flex items-center gap-2 bg-gradient-to-r from-red-600 via-red-700 to-amber-700 hover:from-red-500 hover:to-amber-600 text-white font-black text-xs sm:text-sm px-8 py-3.5 rounded-2xl shadow-xl transition cursor-pointer active:scale-95 ring-2 ring-amber-400/40"
          >
            <span>Order Now</span>
            <ArrowRight className="w-4 h-4 text-amber-200" />
          </button>
        </div>

      </div>
    </section>
  );
};
