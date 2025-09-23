// Option 1: Using Leaflet (Simple 2D maps, completely free)
import { useEffect, useRef, useState } from "react";
import { UserProfile } from "@/context/AuthContext";
import { MapPin, AlertCircle, Loader, Navigation, Users } from "lucide-react";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

declare global {
  interface Window {
    L: any;
    maplibregl: any;
  }
}

// Leaflet implementation (2D, completely free)
function loadLeaflet(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.L) return resolve();
    
    // Load Leaflet CSS
    if (!document.querySelector('link[href*="leaflet"]')) {
      const link = document.createElement('link');
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    
    // Load Leaflet JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Leaflet'));
    document.head.appendChild(script);
  });
}

// MapLibre implementation (3D, free with OSM tiles)
function loadMapLibre(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.maplibregl) return resolve();
    
    // Load MapLibre CSS
    if (!document.querySelector('link[href*="maplibre"]')) {
      const link = document.createElement('link');
      link.href = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.css';
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    
    // Load MapLibre JS
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/maplibre-gl@3.6.2/dist/maplibre-gl.js';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load MapLibre'));
    document.head.appendChild(script);
  });
}

interface MapProps {
  donors?: UserProfile[];
  mapType?: 'leaflet' | 'maplibre';
}

export default function FreeMap({ donors: propDonors, mapType = 'leaflet' }: MapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [firestoreDonors, setFirestoreDonors] = useState<UserProfile[]>([]);

  // Fetch donors from Firestore (same as original)
  useEffect(() => {
    if (!db) {
      console.log("Firestore not available, using prop donors");
      return;
    }

    const donorsQuery = query(
      collection(db, "users"),
      where("role", "==", "donor")
    );

    const unsubscribe = onSnapshot(donorsQuery, (snapshot) => {
      const donors: UserProfile[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        
        if (data.lat && data.lng && 
            typeof data.lat === 'number' && 
            typeof data.lng === 'number' &&
            !isNaN(data.lat) && !isNaN(data.lng)) {
          
          donors.push({
            uid: doc.id,
            name: data.name || "Anonymous Donor",
            role: "donor",
            bloodGroup: data.bloodGroup || "Unknown",
            city: data.city || "Unknown Location",
            phone: data.phone,
            available: data.available !== false,
            lat: data.lat,
            lng: data.lng,
            lastDonatedAt: data.lastDonatedAt,
            createdAt: data.createdAt || Date.now(),
            updatedAt: data.updatedAt || Date.now(),
          } as UserProfile);
        }
      });

      console.log(`Found ${donors.length} donors with coordinates from Firestore`);
      setFirestoreDonors(donors);
    }, (error) => {
      console.error("Error fetching donors from Firestore:", error);
    });

    return () => unsubscribe();
  }, []);

  const donorsToDisplay = firestoreDonors.length > 0 ? firestoreDonors : (propDonors || []);

  // Leaflet implementation
  const initLeafletMap = async () => {
    await loadLeaflet();

    // Default center (Pakistan)
    const defaultCenter: [number, number] = [30.3753, 69.3451]; // [lat, lng]
    
    let center = defaultCenter;
    if (donorsToDisplay.length > 0) {
      const avgLat = donorsToDisplay.reduce((sum, d) => sum + (d.lat || 0), 0) / donorsToDisplay.length;
      const avgLng = donorsToDisplay.reduce((sum, d) => sum + (d.lng || 0), 0) / donorsToDisplay.length;
      center = [avgLat, avgLng];
    }

    // Create Leaflet map with free OpenStreetMap tiles
    map.current = window.L.map(mapContainer.current, {
      center: center,
      zoom: donorsToDisplay.length === 1 ? 12 : donorsToDisplay.length > 0 ? 8 : 6,
    });

    // Free tile layers (choose one)
    const tileLayers = {
      openStreetMap: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      cartoDB: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
      satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    };

    // Add tile layer (completely free)
    window.L.tileLayer(tileLayers.cartoDB, {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map.current);

    // Clear existing markers
    markersRef.current.forEach(marker => map.current.removeLayer(marker));
    markersRef.current = [];

    // Add markers for each donor
    donorsToDisplay.forEach((donor) => {
      if (!donor.lat || !donor.lng) return;

      // Custom icon HTML
      const iconHtml = `
        <div style="
          background: linear-gradient(135deg, ${donor.available ? '#ef4444' : '#6b7280'}, ${donor.available ? '#f43f5e' : '#9ca3af'});
          color: white;
          padding: 8px 12px;
          border-radius: 20px;
          box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
          font-size: 11px;
          font-weight: bold;
          text-align: center;
          border: 3px solid white;
          min-width: 60px;
          position: relative;
        ">
          <div style="font-size: 13px; margin-bottom: 2px;">
            ${donor.bloodGroup || '?'}
          </div>
          <div style="font-size: 9px; opacity: 0.95;">
            ${donor.name?.split(' ')[0] || 'Donor'}
          </div>
        </div>
      `;

      // Create custom icon
      const customIcon = window.L.divIcon({
        html: iconHtml,
        className: 'custom-marker',
        iconSize: [70, 45],
        iconAnchor: [35, 45],
      });

      // Create popup content
      const popupContent = `
        <div style="padding: 12px; max-width: 200px;">
          <div style="display: flex; align-items: center; margin-bottom: 8px;">
            <div style="
              background: linear-gradient(135deg, #ef4444, #f43f5e);
              color: white;
              width: 30px;
              height: 30px;
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              font-weight: bold;
              font-size: 12px;
              margin-right: 8px;
            ">${donor.bloodGroup || '?'}</div>
            <div>
              <div style="font-weight: bold; color: #1f2937;">${donor.name || 'Anonymous Donor'}</div>
              <div style="font-size: 12px; color: #6b7280;">${donor.city || 'Location not specified'}</div>
            </div>
          </div>
          <div style="font-size: 12px; color: #374151; margin-bottom: 4px;">
            <strong>Status:</strong> 
            <span style="color: ${donor.available ? '#059669' : '#dc2626'};">
              ${donor.available ? 'Available' : 'Currently Unavailable'}
            </span>
          </div>
          ${donor.phone ? `
            <div style="font-size: 12px; color: #374151;">
              <strong>Contact:</strong> ${donor.phone}
            </div>
          ` : ''}
        </div>
      `;

      // Create marker with popup
      const marker = window.L.marker([donor.lat, donor.lng], { icon: customIcon })
        .bindPopup(popupContent)
        .addTo(map.current);

      markersRef.current.push(marker);
    });

    // Fit map to markers if multiple donors
    if (donorsToDisplay.length > 1) {
      const group = new window.L.featureGroup(markersRef.current);
      map.current.fitBounds(group.getBounds().pad(0.1));
    }
  };

  // MapLibre implementation (3D, free)
  const initMapLibreMap = async () => {
    await loadMapLibre();

    const defaultCenter = [69.3451, 30.3753]; // [lng, lat]
    
    let center = defaultCenter;
    if (donorsToDisplay.length > 0) {
      const avgLat = donorsToDisplay.reduce((sum, d) => sum + (d.lat || 0), 0) / donorsToDisplay.length;
      const avgLng = donorsToDisplay.reduce((sum, d) => sum + (d.lng || 0), 0) / donorsToDisplay.length;
      center = [avgLng, avgLat];
    }

    map.current = new window.maplibregl.Map({
      container: mapContainer.current,
      style: {
        version: 8,
        sources: {
          'osm': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors'
          }
        },
        layers: [
          {
            id: 'osm',
            type: 'raster',
            source: 'osm'
          }
        ]
      },
      center: center,
      zoom: donorsToDisplay.length === 1 ? 12 : donorsToDisplay.length > 0 ? 8 : 6,
      pitch: 45, // 3D tilt
      bearing: 0
    });

    // Add navigation controls
    map.current.addControl(new window.maplibregl.NavigationControl(), 'top-right');
    map.current.addControl(new window.maplibregl.FullscreenControl(), 'top-right');

    map.current.on('load', () => {
      // Clear existing markers
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];

      // Add markers for each donor
      donorsToDisplay.forEach((donor) => {
        if (!donor.lat || !donor.lng) return;

        // Create custom marker element (same as Mapbox)
        const markerElement = document.createElement('div');
        markerElement.className = 'donor-marker';
        markerElement.innerHTML = `
          <div style="
            background: linear-gradient(135deg, ${donor.available ? '#ef4444' : '#6b7280'}, ${donor.available ? '#f43f5e' : '#9ca3af'});
            color: white;
            padding: 8px 12px;
            border-radius: 20px;
            box-shadow: 0 4px 15px rgba(239, 68, 68, 0.4);
            font-size: 11px;
            font-weight: bold;
            text-align: center;
            cursor: pointer;
            transition: all 0.3s ease;
            border: 3px solid white;
            min-width: 60px;
          ">
            <div style="font-size: 13px; margin-bottom: 2px;">
              ${donor.bloodGroup || '?'}
            </div>
            <div style="font-size: 9px; opacity: 0.95;">
              ${donor.name?.split(' ')[0] || 'Donor'}
            </div>
          </div>
        `;

        const popupContent = `
          <div style="padding: 12px; max-width: 200px;">
            <div style="display: flex; align-items: center; margin-bottom: 8px;">
              <div style="
                background: linear-gradient(135deg, #ef4444, #f43f5e);
                color: white;
                width: 30px;
                height: 30px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-weight: bold;
                font-size: 12px;
                margin-right: 8px;
              ">${donor.bloodGroup || '?'}</div>
              <div>
                <div style="font-weight: bold; color: #1f2937;">${donor.name || 'Anonymous Donor'}</div>
                <div style="font-size: 12px; color: #6b7280;">${donor.city || 'Location not specified'}</div>
              </div>
            </div>
            <div style="font-size: 12px; color: #374151; margin-bottom: 4px;">
              <strong>Status:</strong> 
              <span style="color: ${donor.available ? '#059669' : '#dc2626'};">
                ${donor.available ? 'Available' : 'Currently Unavailable'}
              </span>
            </div>
            ${donor.phone ? `
              <div style="font-size: 12px; color: #374151;">
                <strong>Contact:</strong> ${donor.phone}
              </div>
            ` : ''}
          </div>
        `;

        const popup = new window.maplibregl.Popup({
          offset: [0, -10],
          closeButton: true,
          closeOnClick: true
        }).setHTML(popupContent);

        const marker = new window.maplibregl.Marker(markerElement)
          .setLngLat([donor.lng, donor.lat])
          .setPopup(popup)
          .addTo(map.current);

        markersRef.current.push(marker);
      });

      // Fit map to markers if multiple donors
      if (donorsToDisplay.length > 1) {
        const bounds = new window.maplibregl.LngLatBounds();
        donorsToDisplay.forEach((donor) => {
          if (donor.lat && donor.lng) {
            bounds.extend([donor.lng, donor.lat]);
          }
        });
        map.current.fitBounds(bounds, { padding: 50 });
      }
    });
  };

  useEffect(() => {
    if (!mapContainer.current) return;

    const initMap = async () => {
      try {
        setLoading(true);
        setError(null);

        if (mapType === 'leaflet') {
          await initLeafletMap();
        } else {
          await initMapLibreMap();
        }

        setLoading(false);
      } catch (err) {
        console.error('Map initialization error:', err);
        setError(err instanceof Error ? err.message : 'Failed to load map');
        setLoading(false);
      }
    };

    initMap();

    // Cleanup
    return () => {
      if (map.current) {
        markersRef.current.forEach(marker => {
          if (mapType === 'leaflet') {
            map.current.removeLayer(marker);
          } else {
            marker.remove();
          }
        });
        markersRef.current = [];
        
        if (mapType === 'leaflet') {
          map.current.remove();
        } else {
          map.current.remove();
        }
        map.current = null;
      }
    };
  }, [donorsToDisplay, mapType]);

  return (
    <div className="w-full h-[500px] rounded-2xl overflow-hidden border-2 border-gray-200 shadow-xl relative bg-gray-100">
      {loading && (
        <div className="absolute inset-0 z-50 bg-white/95 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader className="h-10 w-10 animate-spin text-blue-500 mx-auto" />
            <div className="text-lg font-semibold text-gray-700">Loading Free Map...</div>
            <div className="text-sm text-gray-500">
              Using {mapType === 'leaflet' ? 'Leaflet (2D)' : 'MapLibre (3D)'} • No API Key Required
            </div>
          </div>
        </div>
      )}
      
      {error && (
        <div className="absolute inset-0 z-50 bg-white flex items-center justify-center">
          <div className="text-center p-8 space-y-4">
            <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
              <AlertCircle className="h-10 w-10 text-red-500" />
            </div>
            <div className="space-y-2">
              <div className="text-xl font-bold text-gray-800">Map Unavailable</div>
              <div className="text-sm text-gray-600 max-w-md">{error}</div>
            </div>
          </div>
        </div>
      )}
      
      <div ref={mapContainer} className="w-full h-full" />
      
      {/* Map Info Overlay */}
      {!loading && !error && (
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-xl border shadow-lg z-40">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-rose-500 rounded-full flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-gray-800 text-sm">
                {donorsToDisplay.length} Blood Donor{donorsToDisplay.length !== 1 ? 's' : ''}
              </div>
              <div className="text-xs text-gray-600">
                Free Map • No API Key • {mapType === 'leaflet' ? '2D' : '3D'} View
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      {!loading && !error && donorsToDisplay.length > 0 && (
        <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-xl border shadow-lg z-40">
          <div className="text-xs font-semibold text-gray-700 mb-2">Legend</div>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gradient-to-r from-red-500 to-rose-500 rounded-full border border-white"></div>
              <span className="text-xs text-gray-600">Available Donor</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-gradient-to-r from-gray-500 to-gray-400 rounded-full border border-white"></div>
              <span className="text-xs text-gray-600">Unavailable</span>
            </div>
          </div>
        </div>
      )}

      {/* Free Map Badge */}
      {!loading && !error && (
        <div className="absolute top-4 right-4 bg-green-600 text-white px-3 py-2 rounded-lg text-xs z-40">
          <div className="flex items-center space-x-2">
            <span>✅ 100% Free</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Usage examples:
// <FreeMap donors={donors} mapType="leaflet" />    // 2D map, completely free
// <FreeMap donors={donors} mapType="maplibre" />   // 3D map, free with OSM tiles