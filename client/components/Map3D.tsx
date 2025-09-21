import { useEffect, useRef, useState } from "react";
import { UserProfile } from "@/context/AuthContext";
import { MapPin, AlertCircle, Loader } from "lucide-react";

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Google Maps script"));
    document.head.appendChild(s);
  });
}

export default function Map3D({ donors }: { donors: UserProfile[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
    if (!ref.current || !key) {
      setLoading(false);
      return;
    }

    const init = async () => {
      try {
        setLoading(true);
        setError(null);

        await loadScript(
          `https://maps.googleapis.com/maps/api/js?key=${key}&v=beta&libraries=marker`
        );

        // @ts-ignore
        const { Map } = await google.maps.importLibrary("maps");
        // @ts-ignore
        const { AdvancedMarkerElement } = await google.maps.importLibrary("marker");

        const center = { 
          lat: donors[0]?.lat || 30.3753, 
          lng: donors[0]?.lng || 69.3451 
        };

        // Create map with enhanced options
        const map = new Map(ref.current!, {
          center,
          zoom: donors.length ? (donors.length === 1 ? 12 : 8) : 6,
          mapId: process.env.NODE_ENV === 'production' ? 'YOUR_PRODUCTION_MAP_ID' : 'DEMO_MAP_ID',
          tilt: 45,
          heading: 0,
          mapTypeId: 'hybrid', // Shows satellite view with labels
          zoomControl: true,
          mapTypeControl: true,
          streetViewControl: false,
          fullscreenControl: true,
          styles: [
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }]
            }
          ]
        });

        mapRef.current = map;

        // Clear existing markers
        markersRef.current.forEach(marker => {
          marker.map = null;
        });
        markersRef.current = [];

        // Add markers for donors with coordinates
        const validDonors = donors.filter((d) => 
          typeof d.lat === "number" && 
          typeof d.lng === "number" && 
          !isNaN(d.lat) && 
          !isNaN(d.lng)
        );

        if (validDonors.length === 0) {
          setError("No donors have location coordinates set");
          setLoading(false);
          return;
        }

        validDonors.forEach((donor) => {
          // Create custom marker content
          const markerContent = document.createElement('div');
          markerContent.className = 'donor-marker';
          markerContent.innerHTML = `
            <div style="
              background: linear-gradient(135deg, #ef4444, #f43f5e);
              color: white;
              padding: 8px 12px;
              border-radius: 20px;
              box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
              font-size: 12px;
              font-weight: bold;
              text-align: center;
              cursor: pointer;
              transition: transform 0.2s;
              border: 2px solid white;
            ">
              <div style="font-size: 14px; margin-bottom: 2px;">${donor.bloodGroup || '?'}</div>
              <div style="font-size: 10px; opacity: 0.9;">${donor.name || 'Donor'}</div>
            </div>
          `;

          const marker = new AdvancedMarkerElement({
            map,
            position: { lat: donor.lat!, lng: donor.lng! },
            content: markerContent,
            title: `${donor.name} - ${donor.bloodGroup} blood donor${donor.city ? ` in ${donor.city}` : ''}`
          });

          // Add hover effects
          markerContent.addEventListener('mouseenter', () => {
            markerContent.style.transform = 'scale(1.1)';
          });
          
          markerContent.addEventListener('mouseleave', () => {
            markerContent.style.transform = 'scale(1)';
          });

          // Add click handler for future functionality
          markerContent.addEventListener('click', () => {
            // You could show donor details or start a chat here
            console.log('Donor clicked:', donor);
          });

          markersRef.current.push(marker);
        });

        // Adjust map bounds to fit all markers
        if (validDonors.length > 1) {
          const bounds = new google.maps.LatLngBounds();
          validDonors.forEach((donor) => {
            bounds.extend({ lat: donor.lat!, lng: donor.lng! });
          });
          map.fitBounds(bounds, { padding: 50 });
        }

        setLoading(false);
      } catch (err) {
        console.error('Map initialization error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load map');
        setLoading(false);
      }
    };

    init();

    // Cleanup function
    return () => {
      markersRef.current.forEach(marker => {
        marker.map = null;
      });
      markersRef.current = [];
      mapRef.current = null;
    };
  }, [donors]);

  const keyMissing = !import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

  if (keyMissing) {
    return (
      <div className="w-full h-[420px] rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="flex h-full w-full items-center justify-center">
          <div className="text-center p-8 space-y-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto">
              <MapPin className="h-8 w-8 text-white" />
            </div>
            <div className="space-y-2">
              <div className="text-lg font-semibold text-gray-800">3D Map Unavailable</div>
              <div className="text-sm text-gray-600 max-w-md leading-relaxed">
                Add <code className="bg-gray-200 px-2 py-1 rounded text-xs font-mono">VITE_GOOGLE_MAPS_API_KEY</code> to your environment variables to enable the interactive 3D map feature.
              </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 max-w-sm">
              <div className="flex items-center space-x-2 text-yellow-800 text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>Requires Google Maps API integration</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[420px] rounded-2xl overflow-hidden border shadow-lg relative">
      {loading && (
        <div className="absolute inset-0 z-10 bg-white/90 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader className="h-8 w-8 animate-spin text-blue-500 mx-auto" />
            <div className="text-sm text-gray-600">Loading 3D map...</div>
          </div>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 z-10 bg-white flex items-center justify-center">
          <div className="text-center p-8 space-y-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="h-8 w-8 text-red-500" />
            </div>
            <div className="space-y-2">
              <div className="text-lg font-semibold text-gray-800">Map Error</div>
              <div className="text-sm text-gray-600 max-w-md">
                {error}
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={ref} className="w-full h-full" />
      
      {/* Map Info Overlay */}
      {!loading && !error && (
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg border shadow-sm z-10">
          <div className="flex items-center space-x-2 text-sm">
            <MapPin className="h-4 w-4 text-red-500" />
            <span className="font-semibold text-gray-800">
              {markersRef.current.length} Donor{markersRef.current.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}