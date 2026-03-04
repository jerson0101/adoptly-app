import React, { useEffect, useRef, useState } from 'react';
import { config, isMapsReady } from '../config';

interface MapProps {
  center: { lat: number; lng: number };
  zoom: number;
  markers?: Array<{ lat: number; lng: number; title: string }>;
  onClick?: (e: any) => void;
  interactive?: boolean;
}

const Map: React.FC<MapProps> = ({ center, zoom, markers = [], onClick, interactive = true }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [isApiLoaded, setIsApiLoaded] = useState(false);
  
  // Logic to load real Google Maps script if API key is present in config
  useEffect(() => {
    if (isMapsReady() && !(window as any).google) {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${config.googleMapsApiKey}`;
        script.async = true;
        script.defer = true;
        script.onload = () => setIsApiLoaded(true);
        script.onerror = () => console.warn("Google Maps API failed to load, falling back to mock.");
        document.head.appendChild(script);
    } else if ((window as any).google) {
        setIsApiLoaded(true);
    }
  }, []);

  // Mock click handler for fallback mode
  const handleMockClick = (e: React.MouseEvent) => {
    if (!interactive || !onClick) return;
    // Simulate returning a latLng object
    onClick({
       latLng: {
         lat: () => center.lat,
         lng: () => center.lng
       }
    });
  };

  // If API Key is present and loaded, render Real Map (Placeholder logic for real implementation)
  // For this demo context, we stick to the Visual Mock as the "Default Safe State" 
  // but logically prepared to switch if `isApiLoaded` becomes true and logic is expanded.
  
  return (
    <div 
      className={`w-full h-full bg-[#e6f7eb] relative overflow-hidden group select-none ${interactive ? 'cursor-crosshair' : 'cursor-default'}`}
      onClick={handleMockClick}
      ref={mapRef}
    >
      {/* Mock Map Background - CSS Pattern to look like roads */}
      <div className="absolute inset-0 opacity-20" 
           style={{
               backgroundImage: 'linear-gradient(#56A672 1px, transparent 1px), linear-gradient(90deg, #56A672 1px, transparent 1px)',
               backgroundSize: '60px 60px'
           }}>
      </div>
      
      {/* Abstract Map Features */}
      <div className="absolute top-0 right-0 w-2/3 h-1/2 bg-[#cbfce1] rounded-bl-[100px] opacity-60 pointer-events-none"></div>
      <div className="absolute bottom-10 left-0 w-full h-4 bg-white opacity-40 transform -rotate-12 pointer-events-none"></div>
      <div className="absolute top-20 right-0 w-full h-6 bg-[#13f261] opacity-20 transform rotate-45 pointer-events-none"></div>

      {/* Markers */}
      {markers.map((m, i) => {
         const isCenter = m.lat === center.lat && m.lng === center.lng;
         return (
             <div key={i} className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-full mt-[-10px] transition-all duration-500" style={{
                 zIndex: 10,
                 marginLeft: isCenter ? 0 : (i % 2 === 0 ? 30 : -30),
                 marginTop: isCenter ? 0 : (i % 3 === 0 ? -20 : 20)
             }}>
                <div className="flex flex-col items-center">
                    <div className="bg-white/90 backdrop-blur px-2 py-1 rounded-md text-[10px] font-bold shadow-sm mb-1 whitespace-nowrap">
                        {m.title}
                    </div>
                    <span className="material-symbols-rounded text-4xl text-adoptly-neon drop-shadow-lg filter" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                       location_on
                    </span>
                </div>
             </div>
         );
      })}

      {/* User Center Pulse (if no markers) */}
      {markers.length === 0 && (
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
             <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>
             <div className="w-12 h-12 bg-blue-500/20 rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 animate-ping"></div>
          </div>
      )}

      {/* Map Status Badge */}
      <div className="absolute bottom-2 right-2 bg-white/80 backdrop-blur px-2 py-1 rounded text-[10px] text-gray-500 font-bold pointer-events-none flex items-center gap-1">
         <span className="material-symbols-rounded text-sm">map</span>
         {isApiLoaded ? 'Google Maps (Ready)' : 'Map Preview Mode'}
      </div>
      
      {interactive && markers.length === 0 && (
         <div className="absolute top-2 left-1/2 transform -translate-x-1/2 bg-adoptly-dark/80 text-white px-3 py-1 rounded-full text-xs font-bold pointer-events-none">
            Haz clic para marcar ubicación
         </div>
      )}
    </div>
  );
};

export default Map;