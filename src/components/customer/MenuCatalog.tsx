import React, { useState } from 'react';
import { useOrders } from '../../context/OrderContext';
import { Product, ProductCategory } from '../../types';
import { Search, Plus, Check, Clock, Users, Sparkles, Image as ImageIcon } from 'lucide-react';

interface MenuCatalogProps {
  onQuickOrder: (product: Product) => void;
  onStartOrder?: () => void;
}

const CATEGORY_TABS: { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Items' },
  { id: 'whole_lechon', label: 'Whole Lechon' },
  { id: 'package', label: 'Fiesta Packages' },
  { id: 'belly', label: 'Lechon Belly' },
  { id: 'food_tray', label: 'Party Trays' },
  { id: 'kakanin', label: 'Kakanin & Snacks' },
];

export const MenuCatalog: React.FC<MenuCatalogProps> = ({ onQuickOrder, onStartOrder }) => {
  const { products, addToCart } = useOrders();
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAdd = (product: Product) => {
    addToCart(product, 1);
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1200);
  };

  return (
    <div id="menu" className="space-y-6">
        {/* Section Header: Clean & Toned Down */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-700 uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Official Menu & 2026 Prices</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-stone-900 tracking-tight">
              Cebu Lechon Sizes & Fiesta Packages
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Roasted to order daily. Includes complimentary sweet-and-spicy lechon sarsa.
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search size, packages..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:outline-hidden focus:ring-2 focus:ring-red-600 transition shadow-xs"
            />
          </div>
        </div>

        {/* Quick Booking CTA Banner */}
        <div className="bg-gradient-to-r from-red-900 via-red-800 to-amber-900 text-white rounded-2xl p-4 sm:p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-md border border-red-700/50">
          <div>
            <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Authentic Charcoal Wood Roasting</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white mt-1">
              Ready to celebrate with authentic Cebu crispy lechon?
            </h3>
            <p className="text-xs text-stone-200 mt-0.5">
              Lock in your date with 50% deposit via GCash, Bank Transfer, or Cash in person.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => onStartOrder && onStartOrder()}
              className="bg-amber-400 hover:bg-amber-300 text-stone-950 font-black text-xs px-6 py-3 rounded-xl shadow-md transition active:scale-95 cursor-pointer whitespace-nowrap"
            >
              Order Now
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-8 no-scrollbar">
          {CATEGORY_TABS.map((tab) => {
            const isActive = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-red-700 text-white shadow-xs'
                    : 'bg-white text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-stone-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const isJustAdded = addedProductId === product.id;

            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between group"
              >
                <div>
                  {/* Photo with placeholder fallback notice */}
                  <div className="relative aspect-16/10 bg-stone-100 overflow-hidden">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-103 transition duration-300"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = '/src/assets/images/cebu_whole_lechon_roast_1797502173364.jpg';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-amber-50 to-stone-100 p-4 text-center">
                        <ImageIcon className="w-8 h-8 text-amber-600 mb-1 opacity-70" />
                        <span className="text-xs font-bold text-stone-700">An-An’s Lechon</span>
                        <span className="text-[10px] text-stone-400">Photo update ready</span>
                      </div>
                    )}

                    <div className="absolute top-2.5 left-2.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-900 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded shadow-xs">
                        {product.category.replace('_', ' ')}
                      </span>
                    </div>

                    {!product.isAvailable && (
                      <div className="absolute inset-0 bg-stone-900/70 flex items-center justify-center">
                        <span className="bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                          Unavailable Today
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs text-stone-500 mb-1.5 font-medium">
                      <div className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-stone-400" />
                        <span>{product.servings}</span>
                      </div>
                      <span aria-hidden="true">·</span>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        <span>Min. {product.minLeadTimeHours}h Prep</span>
                      </div>
                    </div>

                    <h3 className="text-base font-bold text-stone-900 leading-snug group-hover:text-red-700 transition">
                      {product.name}
                    </h3>

                    <p className="text-xs text-stone-600 leading-relaxed mt-1.5">
                      {product.description}
                    </p>

                    {product.inclusions && product.inclusions.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-stone-100">
                        <ul className="space-y-1">
                          {product.inclusions.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-1.5 text-xs text-stone-700">
                              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer with Price & Actions */}
                <div className="p-4 sm:p-5 pt-0 border-t border-stone-100 mt-2">
                  <div className="flex items-center justify-between pt-3">
                    <div>
                      <p className="text-[10px] text-stone-400 font-semibold uppercase">Price</p>
                      <p className="text-lg font-black text-stone-900 font-mono">
                        ₱{product.price.toLocaleString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAdd(product)}
                        disabled={!product.isAvailable}
                        className={`p-2.5 rounded-xl border transition cursor-pointer ${
                          isJustAdded
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-800 border-stone-200'
                        }`}
                        title="Add to basket"
                      >
                        {isJustAdded ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                      </button>

                      <button
                        onClick={() => onQuickOrder(product)}
                        disabled={!product.isAvailable}
                        className="bg-red-700 hover:bg-red-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition shadow-xs active:scale-95 cursor-pointer whitespace-nowrap"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
    </div>
  );
};
