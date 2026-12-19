import React, { useState, useMemo } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import { Order } from '../../types';
import { BUSINESS_INFO, CEBU_DELIVERY_ZONES } from '../../services/seedData';
import {
  MapPin,
  Flame,
  Truck,
  Navigation,
  Clock,
  ShieldCheck,
  ExternalLink,
  Store,
  CheckCircle2,
} from 'lucide-react';

interface OrderTrackingMapProps {
  order: Order;
}

export const OrderTrackingMap: React.FC<OrderTrackingMapProps> = ({ order }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  // Kitchen Origin
  const kitchenCoords = useMemo(() => BUSINESS_INFO.coordinates, []);

  // Determine destination coordinates based on delivery zone or address
  const destinationCoords = useMemo(() => {
    if (order.fulfillmentType === 'pickup') {
      return kitchenCoords;
    }

    const matchedZone = CEBU_DELIVERY_ZONES.find((z) =>
      order.deliveryAddress?.toLowerCase().includes(z.city.toLowerCase().split(' ')[0])
    );

    if (matchedZone && matchedZone.lat && matchedZone.lng) {
      return { lat: matchedZone.lat, lng: matchedZone.lng };
    }

    // Default to Cebu City North / Mandaue boundary if unspecified
    return { lat: 10.3340, lng: 123.9380 };
  }, [order.fulfillmentType, order.deliveryAddress, kitchenCoords]);

  // Compute live courier position along route based on orderStatus
  const courierCoords = useMemo(() => {
    if (order.fulfillmentType === 'pickup') {
      return kitchenCoords;
    }

    const progressFraction =
      order.orderStatus === 'out_for_delivery'
        ? 0.65
        : order.orderStatus === 'ready_for_pickup'
        ? 0.15
        : order.orderStatus === 'delivered' || order.orderStatus === 'completed'
        ? 1.0
        : 0.0;

    const lat = kitchenCoords.lat + (destinationCoords.lat - kitchenCoords.lat) * progressFraction;
    const lng = kitchenCoords.lng + (destinationCoords.lng - kitchenCoords.lng) * progressFraction;
    return { lat, lng };
  }, [order.orderStatus, order.fulfillmentType, kitchenCoords, destinationCoords]);

  // Map center: midpoint between origin and destination
  const center = useMemo(() => {
    return {
      lat: (kitchenCoords.lat + destinationCoords.lat) / 2,
      lng: (kitchenCoords.lng + destinationCoords.lng) / 2,
    };
  }, [kitchenCoords, destinationCoords]);

  const [activeMarker, setActiveMarker] = useState<'kitchen' | 'courier' | 'destination' | null>(null);

  // External Google Maps directions URL
  const googleMapsDirectionsUrl = useMemo(() => {
    const origin = `${kitchenCoords.lat},${kitchenCoords.lng}`;
    const dest = `${destinationCoords.lat},${destinationCoords.lng}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;
  }, [kitchenCoords, destinationCoords]);

  return (
    <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-xs space-y-3">
      {/* Header bar */}
      <div className="p-4 bg-stone-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-red-700 text-amber-300 flex items-center justify-center font-bold">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-bold flex items-center gap-2">
              <span>Google Maps Order Tracking</span>
              <span className="text-[10px] bg-red-950 text-amber-300 border border-red-800 px-2 py-0.5 rounded font-mono font-bold uppercase">
                {order.orderStatus.replace(/_/g, ' ')}
              </span>
            </h4>
            <p className="text-[11px] text-stone-400">
              {order.fulfillmentType === 'pickup'
                ? 'Store Pick-up · Mandaue City Kitchen'
                : `Dispatching to: ${order.deliveryAddress || 'Metro Cebu'}`}
            </p>
          </div>
        </div>

        <a
          href={googleMapsDirectionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs font-bold text-amber-300 hover:text-amber-200 bg-stone-800 hover:bg-stone-700 px-3 py-1.5 rounded-xl border border-stone-700 transition cursor-pointer"
        >
          <span>Open Maps App</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Map Canvas Container */}
      <div className="relative w-full h-72 sm:h-80 bg-stone-100 overflow-hidden">
        {apiKey ? (
          <APIProvider apiKey={apiKey}>
            <Map
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              defaultCenter={center}
              defaultZoom={order.fulfillmentType === 'pickup' ? 15 : 12}
              gestureHandling="greedy"
              disableDefaultUI={false}
              style={{ width: '100%', height: '100%' }}
            >
              {/* 1. Mandaue Roasting Facility Marker */}
              <AdvancedMarker
                position={kitchenCoords}
                title="An-An's Lechon Mandaue Kitchen"
                onClick={() => setActiveMarker('kitchen')}
              >
                <div className="flex flex-col items-center cursor-pointer group">
                  <div className="bg-red-700 text-white p-2 rounded-2xl shadow-xl border-2 border-white group-hover:scale-110 transition-transform flex items-center gap-1">
                    <Flame className="w-4 h-4 text-amber-300 fill-amber-300 animate-pulse" />
                    <span className="text-[10px] font-black hidden group-hover:inline">An-An's Pit</span>
                  </div>
                  <div className="w-2 h-2 bg-red-700 rotate-45 -mt-1 shadow-sm" />
                </div>
              </AdvancedMarker>

              {/* 2. Destination Marker (if delivery) */}
              {order.fulfillmentType === 'delivery' && (
                <AdvancedMarker
                  position={destinationCoords}
                  title="Delivery Destination"
                  onClick={() => setActiveMarker('destination')}
                >
                  <div className="flex flex-col items-center cursor-pointer group">
                    <div className="bg-emerald-600 text-white p-2 rounded-2xl shadow-xl border-2 border-white group-hover:scale-110 transition-transform flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-white" />
                      <span className="text-[10px] font-bold hidden group-hover:inline">Destination</span>
                    </div>
                    <div className="w-2 h-2 bg-emerald-600 rotate-45 -mt-1 shadow-sm" />
                  </div>
                </AdvancedMarker>
              )}

              {/* 3. Live Courier Vehicle Marker (if out for delivery) */}
              {order.fulfillmentType === 'delivery' && (
                <AdvancedMarker
                  position={courierCoords}
                  title="Dispatch Courier"
                  onClick={() => setActiveMarker('courier')}
                >
                  <div className="flex flex-col items-center cursor-pointer">
                    <div className="bg-amber-400 text-stone-950 p-2 rounded-full shadow-2xl border-2 border-stone-900 animate-bounce flex items-center justify-center">
                      <Truck className="w-4 h-4" />
                    </div>
                    <span className="bg-stone-900/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow mt-1">
                      En Route
                    </span>
                  </div>
                </AdvancedMarker>
              )}
            </Map>
          </APIProvider>
        ) : (
          /* Fallback visual map display when API key is configuring */
          <div className="w-full h-full flex flex-col items-center justify-center bg-stone-900 text-white p-6 text-center space-y-3">
            <MapPin className="w-10 h-10 text-amber-400 animate-bounce" />
            <div>
              <p className="font-bold text-sm">Google Maps Live Courier Tracking</p>
              <p className="text-xs text-stone-400 mt-1 max-w-sm">
                Roasting facility located at FBS Compound, Admacor, Maguikay, Mandaue City.
              </p>
            </div>
            <a
              href={googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition"
            >
              <span>View Location on Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {/* Live Status Overlay Card */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto sm:max-w-xs bg-white/95 backdrop-blur-md rounded-2xl p-3 border border-stone-200 shadow-xl text-xs space-y-1 z-10">
          <div className="flex items-center justify-between font-bold text-stone-900">
            <span className="flex items-center gap-1.5 text-red-700">
              <Store className="w-3.5 h-3.5" />
              <span>An-An’s Kitchen Pit</span>
            </span>
            <span className="text-[10px] text-stone-500 font-mono">
              {order.fulfillmentType === 'pickup' ? 'Ready for Pickup' : 'Transit: ~25-45m'}
            </span>
          </div>
          <p className="text-[11px] text-stone-600 truncate">
            {order.fulfillmentType === 'pickup'
              ? BUSINESS_INFO.location
              : order.deliveryAddress}
          </p>
          <div className="pt-1 flex items-center justify-between text-[10px] text-stone-500 border-t border-stone-100">
            <span>Dispatched in insulated heat crates</span>
            <span className="font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Crackling Crisp</span>
            </span>
          </div>
        </div>
      </div>

      {/* Route & Delivery Specs */}
      <div className="p-4 pt-1 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-stone-700">
        <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <div>
            <p className="text-[10px] text-stone-400 uppercase font-bold">Target Dispatch</p>
            <p className="font-bold text-stone-900">{order.eventDate} at {order.eventTime}</p>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
          <Truck className="w-4 h-4 text-red-600 shrink-0" />
          <div>
            <p className="text-[10px] text-stone-400 uppercase font-bold">Courier / Carrier</p>
            <p className="font-bold text-stone-900">
              {order.fulfillmentType === 'pickup' ? 'Store Kitchen Pick-up' : 'Insulated Van / Grab / Maxim'}
            </p>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
          <div>
            <p className="text-[10px] text-stone-400 uppercase font-bold">Delivery Integrity</p>
            <p className="font-bold text-emerald-800">Cebu Crackling Guarantee</p>
          </div>
        </div>
      </div>
    </div>
  );
};
