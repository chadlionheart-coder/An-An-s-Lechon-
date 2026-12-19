import React from 'react';
import { Award, ArrowRight, PhoneCall, Sparkles, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../../services/seedData';

interface HeroSectionProps {
  onStartOrder: () => void;
  onViewMenu: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onStartOrder, onViewMenu }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 text-white py-8 lg:py-14 border-b border-stone-800">
      {/* Ambient background lighting */}
      <div className="absolute top-0 right-1/4 w-[32rem] h-[32rem] bg-red-700/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Prominent Centerpiece: Authentic Whole Lechon Photo First on Landing Page */}
          <div className="lg:col-span-7 order-1 lg:order-1">
            <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/40 bg-stone-900/90 shadow-2xl shadow-black/80 group">
              <div className="relative aspect-4/3 sm:aspect-16/10 lg:aspect-4/3 w-full overflow-hidden bg-stone-950">
                <img
                  src="/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg"
                  alt="Authentic Cebu Whole Lechon with golden crackling skin roasted on banana leaves"
                  className="w-full h-full object-cover transform group-hover:scale-103 transition duration-700"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg';
                  }}
                />
                
                {/* Elegant overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />
                
                {/* Top Badge */}
                <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                  <span className="bg-red-700/95 backdrop-blur-md text-white text-[10px] sm:text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg border border-red-500/40 shadow-md flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Mandaue Native Charcoal Roast</span>
                  </span>
                </div>

                {/* Bottom Image Caption & Live Pricing Tag */}
                <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-amber-950/90 border border-amber-600/50 px-2 py-0.5 rounded">
                      Cebu’s Signature Specialty
                    </span>
                    <h3 className="text-lg sm:text-2xl font-black text-white mt-1 drop-shadow-md">
                      Golden Crackling Whole Lechon
                    </h3>
                    <p className="text-xs text-stone-300 font-medium hidden sm:block">
                      Infused with native lemongrass, garlic & sea salt
                    </p>
                  </div>
                  <div className="text-right shrink-0 bg-stone-950/80 backdrop-blur-md p-2.5 rounded-xl border border-white/10">
                    <p className="text-[10px] text-stone-400 font-bold uppercase">Starting at</p>
                    <p className="text-xl sm:text-2xl font-black text-amber-400 font-mono leading-none mt-0.5">
                      ₱7,500
                    </p>
                    <span className="text-[9px] text-emerald-400 font-semibold">Available for Order</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Side Information with Prominent "Order" Button directly below Description */}
          <div className="lg:col-span-5 order-2 lg:order-2 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/90 border border-red-800 text-amber-300 text-xs font-bold shadow-xs">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>Authentic Mandaue City, Cebu Lechon</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1] text-white">
              Cebu’s Crispiest & Tastiest <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-red-400">Whole Lechon</span>
            </h1>

            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              Charcoal-roasted native pig with signature golden crackling skin and aromatic lemongrass-garlic herb stuffing. Ready for daily family meals, same-day rush bookings, and grand fiestas.
            </p>

            {/* Side Action: Prominent "Order" Button below description */}
            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                {/* Big Prominent "Order Now" Button */}
                <button
                  onClick={onStartOrder}
                  className="flex-1 min-w-[140px] flex items-center justify-center gap-2 bg-gradient-to-r from-red-600 via-red-700 to-amber-700 hover:from-red-500 hover:to-amber-600 text-white font-black text-base px-7 py-4 rounded-2xl shadow-xl shadow-red-950/50 transition active:scale-95 cursor-pointer whitespace-nowrap ring-2 ring-amber-400/40 hover:ring-amber-400"
                >
                  <span>Order Now</span>
                  <ArrowRight className="w-5 h-5 text-amber-200" />
                </button>

                {/* View Menu Button */}
                <button
                  onClick={onViewMenu}
                  className="flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-700 text-stone-200 border border-stone-700 font-bold text-xs sm:text-sm px-5 py-4 rounded-2xl transition active:scale-95 cursor-pointer whitespace-nowrap"
                >
                  <span>View Sizes & Prices</span>
                </button>
              </div>

              {/* Direct Store Contact */}
              <div className="flex items-center justify-between text-xs text-stone-400 pt-1">
                <a
                  href={`tel:${BUSINESS_INFO.primaryCallNumber.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 text-emerald-400 hover:underline font-bold"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Call / Viber: {BUSINESS_INFO.primaryCallNumber}</span>
                </a>
                <span className="flex items-center gap-1 text-stone-400">
                  <MapPin className="w-3.5 h-3.5 text-red-400" />
                  <span>Mandaue City, Cebu</span>
                </span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
