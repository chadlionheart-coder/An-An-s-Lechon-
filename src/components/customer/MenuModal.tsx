import React, { useState } from 'react';
import { X, ShoppingBag, Flame, Zap, MapPin, ArrowRight, Sparkles } from 'lucide-react';
import { MenuCatalog } from './MenuCatalog';
import { Product } from '../../types';
import { BUSINESS_INFO, CEBU_DELIVERY_ZONES } from '../../services/seedData';

interface MenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onQuickOrder: (product: Product) => void;
  onStartOrder: () => void;
  initialTab?: 'menu' | 'wood_roasted' | 'rush_capable' | 'metro_cebu';
}

export const MenuModal: React.FC<MenuModalProps> = ({
  isOpen,
  onClose,
  onQuickOrder,
  onStartOrder,
  initialTab = 'menu',
}) => {
  const [activeTab, setActiveTab] = useState<'menu' | 'wood_roasted' | 'rush_capable' | 'metro_cebu'>(initialTab);

  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl shadow-2xl border border-stone-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-stone-900 text-white flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
              An-An’s Lechon Mandaue
            </span>
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
              <span>Menu & Ordering Catalog</span>
              <span className="text-[10px] font-mono font-bold bg-red-700 text-white px-2 py-0.5 rounded">
                2026 Prices
              </span>
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-stone-800 text-stone-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tabs Bar */}
        <div className="bg-stone-100 px-6 pt-2 border-b border-stone-200 flex items-center gap-4 sm:gap-6 text-xs font-bold text-stone-600 shrink-0 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('menu')}
            className={`pb-2.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'menu'
                ? 'border-red-700 text-red-700 font-extrabold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-red-700" />
            <span>Menu & Ordering</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('wood_roasted')}
            className={`pb-2.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'wood_roasted'
                ? 'border-red-700 text-red-700 font-extrabold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-600" />
            <span>Wood-Roasted</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('rush_capable')}
            className={`pb-2.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'rush_capable'
                ? 'border-red-700 text-red-700 font-extrabold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <Zap className="w-4 h-4 text-amber-600" />
            <span>Rush Capable</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('metro_cebu')}
            className={`pb-2.5 transition cursor-pointer border-b-2 flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'metro_cebu'
                ? 'border-red-700 text-red-700 font-extrabold'
                : 'border-transparent text-stone-600 hover:text-stone-900'
            }`}
          >
            <MapPin className="w-4 h-4 text-emerald-600" />
            <span>Delivery & Location</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs sm:text-sm text-stone-800">
          {/* TAB 1: MENU & ORDERING CATALOG */}
          {activeTab === 'menu' && (
            <MenuCatalog
              onQuickOrder={(product) => {
                onClose();
                onQuickOrder(product);
              }}
              onStartOrder={() => {
                onClose();
                onStartOrder();
              }}
            />
          )}

          {/* TAB 2: WOOD-ROASTED HERITAGE */}
          {activeTab === 'wood_roasted' && (
            <div className="space-y-4">
              <div className="bg-stone-50 rounded-2xl p-6 border border-stone-200 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-7 space-y-3">
                  <span className="text-[10px] font-bold text-red-700 uppercase tracking-widest bg-red-100 px-2 py-0.5 rounded">
                    100% Native Wood Charcoal Roasting
                  </span>
                  <h3 className="text-lg sm:text-xl font-black text-stone-900">
                    Slow-Roasted Over Natural Charcoal for Glassy Crackling Skin
                  </h3>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    At our Mandaue City kitchen, we never cut corners with electric or gas ovens. Every whole pig is carefully spun by hand over natural wood charcoal and seasoned native hardwood for 4 to 5 hours, achieving an irreplaceable smoky aroma and paper-thin crispness that stays crunchy for hours.
                  </p>
                  <p className="text-xs text-stone-600 leading-relaxed">
                    Stuffed fresh with aromatic native lemongrass, crushed garlic, and spring onions with zero artificial food coloring or chemical tenderizers.
                  </p>
                </div>
                <div className="md:col-span-5">
                  <img
                    src="/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg"
                    alt="Authentic Cebu Lechon Wood Roasted"
                    className="w-full aspect-16/10 object-cover rounded-xl border border-stone-300 shadow-xs"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: RUSH CAPABLE */}
          {activeTab === 'rush_capable' && (
            <div className="space-y-4">
              <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200 space-y-3">
                <span className="text-[10px] font-bold text-amber-800 uppercase tracking-widest bg-amber-200/80 px-2 py-0.5 rounded">
                  Fast-Track Same-Day Roasting
                </span>
                <h3 className="text-lg sm:text-xl font-black text-stone-900">
                  Emergency Rush Orders with 4 to 6 Hours Lead Time
                </h3>
                <p className="text-xs text-stone-700 leading-relaxed">
                  Last-minute VIP visitor? Unexpected gathering? An-An’s Lechon maintains dedicated rapid-fire charcoal pits and fresh native pig stocks to accommodate same-day rush bookings throughout Metro Cebu.
                </p>
                <div className="p-4 bg-white rounded-xl border border-amber-200 text-xs text-stone-800 space-y-2">
                  <h4 className="font-bold text-stone-900">Rush Roasting Protocol:</h4>
                  <p>1. Select <strong>Emergency Rush</strong> in the checkout wizard.</p>
                  <p>2. 100% full downpayment via GCash or Bank secures your immediate pit queue.</p>
                  <p>3. Kitchen crew begins roasting immediately with priority dispatch.</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: METRO CEBU DELIVERY & KITCHEN */}
          {activeTab === 'metro_cebu' && (
            <div className="space-y-4">
              <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
                <h3 className="text-base font-bold text-stone-900">
                  Pick-up Location & Delivery Coverage
                </h3>
                <p className="text-xs text-stone-600">
                  <strong>Mandaue Roasting Pit:</strong> {BUSINESS_INFO.location}
                  <br />
                  <strong>Operating Hours:</strong> {BUSINESS_INFO.operatingHours}
                  <br />
                  <strong>Phone / Viber:</strong> {BUSINESS_INFO.primaryCallNumber}
                </p>
              </div>

              <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200 space-y-3">
                <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider">
                  Metro Cebu Delivery Rates
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {CEBU_DELIVERY_ZONES.map((zone, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-white border border-stone-200 flex items-center justify-between"
                    >
                      <span className="font-medium text-stone-800">{zone.city}</span>
                      <span className="font-mono font-bold text-stone-900">
                        {zone.baseFee === 0 ? 'FREE' : `₱${zone.baseFee}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-stone-600 hover:text-stone-900 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onStartOrder();
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-red-700 to-amber-700 hover:from-red-800 hover:to-amber-800 text-white font-bold text-xs px-6 py-2.5 rounded-xl shadow-md cursor-pointer transition active:scale-95"
          >
            <span>Order Now</span>
            <ArrowRight className="w-4 h-4 text-amber-200" />
          </button>
        </div>
      </div>
    </div>
  );
};
