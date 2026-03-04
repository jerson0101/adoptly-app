
import React, { useState, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';

const containerStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '1rem'
};

const defaultCenter = {
    lat: 40.416775,
    lng: -3.703790
};

interface GoogleMapComponentProps {
    apiKey?: string;
    mode?: 'view' | 'select';
    initialLocation?: { lat: number; lng: number };
    center?: { lat: number; lng: number };
    onLocationSelect?: (lat: number, lng: number) => void;
    markers?: Array<{ lat: number; lng: number; title?: string }>;
}

const GoogleMapComponent: React.FC<GoogleMapComponentProps> = ({
    apiKey,
    mode = 'view',
    initialLocation,
    center,
    onLocationSelect,
    markers = []
}) => {
    // Use provided key or fallback to env var
    const mapsKey = apiKey || import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

    const { isLoaded } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: mapsKey
    });

    const [map, setMap] = useState<google.maps.Map | null>(null);
    const [internalLocation, setInternalLocation] = useState(initialLocation || defaultCenter);

    // Prioritize prop center, fallback to internal state
    const mapCenter = center || internalLocation;

    const onLoad = useCallback(function callback(map: google.maps.Map) {
        // const bounds = new window.google.maps.LatLngBounds(center);
        // map.fitBounds(bounds);
        setMap(map);
    }, []);

    const onUnmount = useCallback(function callback(map: google.maps.Map) {
        setMap(null);
    }, []);

    const handleMapClick = (e: google.maps.MapMouseEvent) => {
        if (mode === 'select' && e.latLng) {
            const lat = e.latLng.lat();
            const lng = e.latLng.lng();
            setInternalLocation({ lat, lng });
            if (onLocationSelect) {
                onLocationSelect(lat, lng);
            }
        }
    };

    if (!isLoaded) {
        return <div className="w-full h-full bg-gray-100 rounded-2xl flex items-center justify-center text-adoptly-muted font-medium animate-pulse">Cargando Mapa...</div>;
    }

    // If no API key is present
    if (!mapsKey) {
        return <div className="w-full h-full bg-red-50 rounded-2xl flex items-center justify-center text-red-500 font-bold p-4 text-center">Falta API Key de Google Maps</div>;
    }

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={mapCenter}
            zoom={13}
            onLoad={onLoad}
            onUnmount={onUnmount}
            onClick={handleMapClick}
            options={{
                disableDefaultUI: true,
                zoomControl: true,
                styles: [
                    {
                        "featureType": "all",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#f5f5f5" }]
                    },
                    {
                        "featureType": "water",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#c9ecfe" }]
                    },
                    {
                        "featureType": "poi",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#eeeeee" }]
                    }
                ]
            }}
        >
            {/* Render selection marker */}
            {mode === 'select' && (
                <Marker position={internalLocation} />
            )}

            {/* Render prop markers */}
            {mode === 'view' && markers.map((m, i) => (
                <Marker key={i} position={m} title={m.title} />
            ))}
        </GoogleMap>
    );
};

export default React.memo(GoogleMapComponent);
