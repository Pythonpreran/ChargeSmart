
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Battery, Brain, MapPin, Navigation } from "lucide-react";

interface MapContainerProps {
  stations: any[];
  selectedStation: any;
  onStationSelect: (station: any) => void;
  filterType: string;
  isModelReady: boolean;
  currentTime: Date;
  getPredictionData: (stationId: number) => any;
  getHeatColor: (stationId: number) => string;
}

const MapContainer = ({ 
  stations, 
  selectedStation, 
  onStationSelect, 
  filterType, 
  isModelReady, 
  currentTime,
  getPredictionData,
  getHeatColor 
}: MapContainerProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const routeLineRef = useRef<L.LayerGroup | null>(null);
  
  const [userLocation, setUserLocation] = useState<[number, number]>([12.9716, 77.5946]); // Default to Bangalore center
  const [showRoute, setShowRoute] = useState(false);
  const [activeRoute, setActiveRoute] = useState<any>(null);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return;

    const map = L.map(mapRef.current).setView([12.9716, 77.5946], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    mapInstanceRef.current = map;

    // Add draggable user location marker
    const userIcon = L.divIcon({
      className: 'user-location-marker',
      html: `
        <div style="
          background: linear-gradient(45deg, #3b82f6, #1d4ed8);
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 4px solid white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          color: white;
          cursor: move;
          position: relative;
        ">
          👤
          <div style="
            position: absolute;
            bottom: -8px;
            left: 50%;
            transform: translateX(-50%);
            width: 0;
            height: 0;
            border-left: 8px solid transparent;
            border-right: 8px solid transparent;
            border-top: 8px solid #1d4ed8;
          "></div>
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 40]
    });

    const userMarker = L.marker(userLocation, { 
      icon: userIcon,
      draggable: true,
      zIndexOffset: 1000
    }).addTo(map);

    userMarker.on('dragend', (e) => {
      const newPos = e.target.getLatLng();
      setUserLocation([newPos.lat, newPos.lng]);
      console.log('User location updated:', newPos.lat, newPos.lng);
      
      // Update route if one is active
      if (activeRoute) {
        navigateToStation(activeRoute);
      }
    });

    userMarkerRef.current = userMarker;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update user marker position when userLocation changes
  useEffect(() => {
    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng(userLocation);
    }
  }, [userLocation]);

  // Calculate distance between two points using Haversine formula
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return Math.round(distance * 10) / 10; // Round to 1 decimal place
  };

  // Simple navigation - just show direction and distance
  const getDirection = (start: [number, number], end: [number, number]): string => {
    const latDiff = end[0] - start[0];
    const lngDiff = end[1] - start[1];
    
    const angle = Math.atan2(lngDiff, latDiff) * 180 / Math.PI;
    
    if (angle >= -22.5 && angle < 22.5) return "⬆️ North";
    if (angle >= 22.5 && angle < 67.5) return "↗️ Northeast";
    if (angle >= 67.5 && angle < 112.5) return "➡️ East";
    if (angle >= 112.5 && angle < 157.5) return "↘️ Southeast";
    if (angle >= 157.5 || angle < -157.5) return "⬇️ South";
    if (angle >= -157.5 && angle < -112.5) return "↙️ Southwest";
    if (angle >= -112.5 && angle < -67.5) return "⬅️ West";
    return "↖️ Northwest";
  };

  // Simple navigation without route drawing
  const navigateToStation = (station: any) => {
    if (!mapInstanceRef.current) return;

    // Clear any existing route
    if (routeLineRef.current) {
      mapInstanceRef.current.removeLayer(routeLineRef.current);
      routeLineRef.current = null;
    }

    // Calculate distance and direction
    const distance = calculateDistance(userLocation[0], userLocation[1], station.lat, station.lng);
    const direction = getDirection([userLocation[0], userLocation[1]], [station.lat, station.lng]);
    const estimatedTime = Math.round(distance * 3); // 3 minutes per km in city traffic
    
    // Create simple arrow line pointing to station
    const arrowLine = L.polyline([
      [userLocation[0], userLocation[1]], 
      [station.lat, station.lng]
    ], {
      color: '#4285f4',
      weight: 4,
      opacity: 0.7,
      dashArray: '10, 5',
      className: 'navigation-arrow'
    }).addTo(mapInstanceRef.current);

    routeLineRef.current = L.layerGroup([arrowLine]);

    // Center map to show both points
    const bounds = L.latLngBounds([
      [userLocation[0], userLocation[1]], 
      [station.lat, station.lng]
    ]);
    mapInstanceRef.current.fitBounds(bounds, { 
      padding: [50, 50],
      maxZoom: 14
    });

    setShowRoute(true);
    setActiveRoute(station);
    
    // Show navigation popup with clear instructions
    setTimeout(() => {
      if (mapInstanceRef.current) {
        const popup = L.popup({
          closeButton: true,
          autoClose: false,
          closeOnClick: false,
          className: 'navigation-popup'
        })
        .setLatLng([station.lat, station.lng])
        .setContent(`
          <div style="text-align: center; padding: 12px; min-width: 200px;">
            <div style="font-weight: bold; color: #4285f4; font-size: 16px; margin-bottom: 8px;">
              🧭 Navigation to ${station.name}
            </div>
            <div style="background: #f8f9fa; padding: 8px; border-radius: 6px; margin-bottom: 8px;">
              <div style="font-size: 14px; margin-bottom: 4px;">
                <strong>${direction}</strong>
              </div>
              <div style="font-size: 12px; color: #666;">
                📍 ${distance}km away • ⏱️ ~${estimatedTime} min
              </div>
            </div>
            <div style="font-size: 11px; color: #888; line-height: 1.3;">
              Follow the dashed blue line<br>
              Use Google Maps for turn-by-turn directions
            </div>
            <button onclick="window.openInGoogleMaps(${station.lat}, ${station.lng}, '${station.name}')" style="
              width: 100%;
              padding: 8px;
              background: #34a853;
              color: white;
              border: none;
              border-radius: 4px;
              font-size: 12px;
              margin-top: 8px;
              cursor: pointer;
            ">
              🗺️ Open in Google Maps
            </button>
          </div>
        `)
        .openOn(mapInstanceRef.current);
      }
    }, 500);
    
    console.log(`🧭 Navigation: Go ${direction} for ${distance}km to reach ${station.name}`);
  };

  // Clear route function
  const clearRoute = () => {
    if (routeLineRef.current && mapInstanceRef.current) {
      mapInstanceRef.current.removeLayer(routeLineRef.current);
      routeLineRef.current = null;
    }
    setShowRoute(false);
    setActiveRoute(null);
    
    // Close any open popups
    if (mapInstanceRef.current) {
      mapInstanceRef.current.closePopup();
    }
  };

  // Update markers when data changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current?.removeLayer(marker);
    });
    markersRef.current = [];

    // Add new markers
    stations.forEach(station => {
      const color = getHeatColor(station.id);
      const prediction = getPredictionData(station.id);
      
      // Calculate distance from user location
      const distanceFromUser = calculateDistance(userLocation[0], userLocation[1], station.lat, station.lng);
      
      const icon = L.divIcon({
        className: 'custom-div-icon',
        html: `
          <div style="
            background-color: ${color};
            width: 30px;
            height: 30px;
            border-radius: 50%;
            border: 3px solid ${selectedStation?.id === station.id ? '#16a34a' : '#000000'};
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 14px;
            color: white;
            box-shadow: 0 3px 8px rgba(0,0,0,0.5);
            position: relative;
          ">
            ${station.type === 'fast-charging' ? '⚡' : station.type === 'battery-swap' ? '🔋' : '📍'}
            <div style="
              position: absolute;
              top: -5px;
              right: -5px;
              width: 14px;
              height: 14px;
              background: ${isModelReady ? '#10b981' : '#f59e0b'};
              border-radius: 50%;
              border: 2px solid white;
              font-size: 8px;
              display: flex;
              align-items: center;
              justify-content: center;
            ">${isModelReady ? '🧠' : '⏳'}</div>
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });

      const marker = L.marker([station.lat, station.lng], { icon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(`
          <div style="min-width: 260px;">
            <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">
              ${station.name}
            </h3>
            <p style="margin: 0 0 8px 0; color: #666; font-size: 14px;">
              ${station.location}
            </p>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <span style="
                display: inline-block;
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background-color: ${
                  prediction.status === 'available' ? '#10b981' :
                  prediction.status === 'moderate' ? '#f59e0b' :
                  prediction.status === 'busy' ? '#ef4444' :
                  prediction.status === 'critical' ? '#dc2626' :
                  prediction.status === 'full' ? '#dc2626' : '#7f1d1d'
                };
              "></span>
              <span style="font-size: 12px; text-transform: capitalize; font-weight: 500;">
                ${prediction.status}
              </span>
            </div>
            <div style="font-size: 12px; line-height: 1.4; margin-bottom: 8px;">
              <div>Availability: ${prediction.availability}/8</div>
              <div>Wait time: ${prediction.waitTime}m</div>
              <div>Distance from you: ${distanceFromUser}km</div>
              <div>Rate: ₹${station.price}/hr</div>
            </div>
            <div style="font-size: 11px; color: #666; padding: 4px; background: #f3f4f6; border-radius: 4px; margin-bottom: 8px;">
              🤖 Smart Prediction: ${Math.round(prediction.predictedUsage * 100)}% usage
              <br>📊 Confidence: ${Math.round(prediction.confidence * 100)}%
            </div>
            <button onclick="window.navigateToStation(${station.id})" style="
              width: 100%;
              padding: 8px;
              background: linear-gradient(to right, #4285f4, #1d4ed8);
              color: white;
              border: none;
              border-radius: 6px;
              font-size: 12px;
              cursor: pointer;
              font-weight: 500;
              margin-bottom: 4px;
            ">
              🧭 Navigate Here
            </button>
            ${activeRoute?.id === station.id ? `
              <button onclick="window.clearRoute()" style="
                width: 100%;
                padding: 6px;
                background: #f3f4f6;
                color: #666;
                border: 1px solid #e5e7eb;
                border-radius: 6px;
                font-size: 11px;
                cursor: pointer;
              ">
                Clear Route
              </button>
            ` : ''}
          </div>
        `)
        .on('click', () => {
          onStationSelect(station);
        });

      markersRef.current.push(marker);
    });

    // Expose navigation functions globally for popup buttons
    (window as any).navigateToStation = (stationId: number) => {
      const station = stations.find(s => s.id === stationId);
      if (station) {
        navigateToStation(station);
        onStationSelect(station);
      }
    };

    (window as any).clearRoute = () => {
      clearRoute();
    };

    // Add Google Maps integration
    (window as any).openInGoogleMaps = (lat: number, lng: number, name: string) => {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&destination_place_id=${encodeURIComponent(name)}`;
      window.open(url, '_blank');
    };
  }, [stations, currentTime, selectedStation, isModelReady, getPredictionData, getHeatColor, onStationSelect, userLocation, activeRoute]);

  return (
    <Card className="h-[600px] bg-white/70 backdrop-blur-sm border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2 text-green-600" />
            Smart Prediction Map
          </CardTitle>
          <div className="flex gap-2">
            {showRoute && (
              <Button
                size="sm"
                variant="outline"
                onClick={clearRoute}
                className="border-red-200 text-red-600 hover:bg-red-50"
              >
                Clear Route
              </Button>
            )}
            <Button
              size="sm"
              variant={filterType === "all" ? "default" : "outline"}
              onClick={() => console.log('Filter: all')}
            >
              All
            </Button>
            <Button
              size="sm"
              variant={filterType === "fast-charging" ? "default" : "outline"}
              onClick={() => console.log('Filter: fast-charging')}
            >
              <Zap className="w-4 h-4 mr-1" />
              Fast
            </Button>
            <Button
              size="sm"
              variant={filterType === "battery-swap" ? "default" : "outline"}
              onClick={() => console.log('Filter: battery-swap')}
            >
              <Battery className="w-4 h-4 mr-1" />
              Swap
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="h-full p-4">
        <div className="relative w-full h-full rounded-lg overflow-hidden">
          <div
            ref={mapRef}
            className="absolute inset-0 w-full h-full"
            style={{ height: '100%' }}
          />
          
          {/* User Location Info */}
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-md z-[1000]">
            <div className="text-sm font-semibold mb-2 flex items-center">
              <MapPin className="w-4 h-4 mr-1 text-blue-600" />
              Your Location
            </div>
            <div className="text-xs text-gray-600">
              📍 Lat: {userLocation[0].toFixed(4)}
              <br />
              📍 Lng: {userLocation[1].toFixed(4)}
              <br />
              <span className="text-blue-600">Drag marker to move</span>
            </div>
            {showRoute && activeRoute && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <div className="text-xs text-green-600 font-medium">
                  🗺️ Route to {activeRoute.name}
                </div>
                <div className="text-xs text-gray-500">
                  📍 {activeRoute.actualDistance || 'Calculating...'}km
                </div>
              </div>
            )}
          </div>

          <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-md z-[1000]">
            <div className="text-sm font-semibold mb-2">🧠 Smart Heat Map</div>
            <div className="space-y-1 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-900 rounded"></div>
                <span>90%+ (Full)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-600 rounded"></div>
                <span>80%+ (Very Busy)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded"></div>
                <span>60%+ (Busy)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                <span>40%+ (Moderate)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded"></div>
                <span>20%+ (Low)</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-600 rounded"></div>
                <span>&lt;20% (Available)</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MapContainer;
