import React, { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { getNearbyHospitals, getUserLocation } from '../services/hospitals';
import { MapPin, AlertCircle, Loader2, X, ExternalLink, Phone, Globe, Navigation, Building2 } from 'lucide-react';

// Fix for default marker icons in Leaflet with React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Global map instances tracker to prevent double initialization
const mapInstances = new Map();

// Calculate search radius based on zoom level
function calculateRadiusFromZoom(zoom) {
  // Zoom levels: 1 (world) to 18 (street)
  // Return radius in meters
  const radiusMap = {
    1: 50000000,   // 50,000 km
    2: 20000000,   // 20,000 km
    3: 10000000,   // 10,000 km
    4: 5000000,    // 5,000 km
    5: 2000000,    // 2,000 km
    6: 1000000,    // 1,000 km
    7: 500000,     // 500 km
    8: 200000,     // 200 km
    9: 100000,     // 100 km
    10: 50000,     // 50 km
    11: 20000,     // 20 km
    12: 10000,     // 10 km
    13: 5000,      // 5 km
    14: 2000,      // 2 km
    15: 1000,      // 1 km
    16: 500,       // 500 m
    17: 200,       // 200 m
    18: 100        // 100 m
  };
  
  const zoomLevel = Math.max(1, Math.min(18, Math.round(zoom)));
  return radiusMap[zoomLevel] || 10000; // Default to 10km
}

// Component to handle map view updates and detect zoom/pan changes
function MapViewUpdater({ center, zoom, onViewChange }) {
  const map = useMap();
  const lastBoundsRef = useRef(null);
  const debounceTimerRef = useRef(null);
  
  useEffect(() => {
    if (center && map) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center, zoom, map]);

  // Listen to map move/zoom events to reload hospitals for visible area
  useEffect(() => {
    if (!map || !onViewChange) return;

    const handleMoveEnd = () => {
      // Debounce to avoid too many API calls
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      
      debounceTimerRef.current = setTimeout(() => {
        const bounds = map.getBounds();
        const center = map.getCenter();
        const zoom = map.getZoom();
        
        // Calculate approximate radius based on zoom level
        const radius = calculateRadiusFromZoom(zoom);
        
        // Only trigger if bounds changed significantly
        const boundsKey = `${bounds.getSouth().toFixed(2)}-${bounds.getNorth().toFixed(2)}-${bounds.getWest().toFixed(2)}-${bounds.getEast().toFixed(2)}`;
        if (lastBoundsRef.current !== boundsKey) {
          lastBoundsRef.current = boundsKey;
          onViewChange({
            lat: center.lat,
            lon: center.lng,
            radius: radius,
            bounds: bounds
          });
        }
      }, 500); // 500ms debounce
    };

    map.on('moveend', handleMoveEnd);
    map.on('zoomend', handleMoveEnd);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
      map.off('moveend', handleMoveEnd);
      map.off('zoomend', handleMoveEnd);
    };
  }, [map, onViewChange]);

  return null;
}

// Simple wrapper to prevent double mount in StrictMode
const SafeMapContainer = ({ center, zoom, children, onMapCreated, mapKey }) => {
  const hasRenderedRef = useRef(false);
  
  // Reset on unmount
  useEffect(() => {
    return () => {
      hasRenderedRef.current = false;
    };
  }, []);
  
  // Always render the map - use default center if not provided
  const mapCenter = center || [0, 0]; // Default: World center
  const mapZoomLevel = zoom || 2;
  
  // Use the mapKey to ensure fresh render when needed
  const renderKey = `${mapKey}-${hasRenderedRef.current ? 'rendered' : 'fresh'}`;
  
  if (!hasRenderedRef.current) {
    hasRenderedRef.current = true;
  }
  
  return (
    <MapContainer
      key={renderKey}
      center={mapCenter}
      zoom={mapZoomLevel}
      style={{ height: '100%', width: '100%', zIndex: 1 }}
      scrollWheelZoom={true}
      whenCreated={onMapCreated}
    >
      {children}
    </MapContainer>
  );
};

// Custom hospital marker icon
const createHospitalIcon = () => {
  return L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

// Custom user location marker icon
const createUserIcon = () => {
  return L.icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });
};

const MapWithHospitals = ({ isDark = false }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [locationError, setLocationError] = useState('');
  const [selectedHospital, setSelectedHospital] = useState(null); // Selected hospital for side panel
  const [mapCenter, setMapCenter] = useState(null); // No default - will be set when location is detected
  const [mapZoom, setMapZoom] = useState(13);
  const [mapReady, setMapReady] = useState(false); // Flag to control map rendering
  const [manualLocation, setManualLocation] = useState({ lat: '', lon: '' }); // Manual location input
  const [showManualInput, setShowManualInput] = useState(false); // Toggle manual input
  const [locationLoading, setLocationLoading] = useState(true); // Location detection loading
  const radiusRef = useRef(1000); // Default 1km radius
  const mapInstanceRef = useRef(null); // Reference to map instance
  const initTimeoutRef = useRef(null); // Timeout ref for delayed initialization
  const componentIdRef = useRef(`map-${Date.now()}-${Math.random()}`); // Unique component ID

  // Get user location on component mount
  useEffect(() => {
    const componentId = componentIdRef.current;
    
    // Initialize map with a default center (will be updated when location is detected)
    // Use a neutral center that works globally
    if (!mapCenter) {
      setMapCenter([0, 0]); // Default to world center
      setMapZoom(2);
    }
    setMapReady(true);
    
    // Try to auto-detect location
    setLocationLoading(true);
    loadUserLocation();
    
    // Cleanup function to remove map instance on unmount
    return () => {
      if (initTimeoutRef.current) {
        clearTimeout(initTimeoutRef.current);
      }
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove();
        } catch (e) {
          // Map might already be removed, ignore error
        }
        mapInstanceRef.current = null;
      }
      // Remove from instances tracker
      mapInstances.delete(componentId);
    };
  }, []);

  // Handle map view changes (zoom/pan) to reload hospitals
  const handleMapViewChange = async ({ lat, lon, radius, bounds }) => {
    if (!lat || !lon) return;
    
    // Update radius ref to match zoom level
    radiusRef.current = radius;
    
    // Load hospitals for the new view
    await loadHospitals(lat, lon, radius);
  };

  const loadUserLocation = async () => {
    try {
      setLocationError('');
      setLocationLoading(true);
      const location = await getUserLocation();
      setUserLocation(location);
      setMapCenter([location.lat, location.lon]);
      setMapZoom(15);
      setLocationLoading(false);
      // Automatically load hospitals when location is detected
      loadHospitals(location.lat, location.lon, radiusRef.current);
    } catch (err) {
      setLocationError(err.message);
      setLocationLoading(false);
      console.error('Location error:', err);
      // Show manual input option if auto-detection fails
      setShowManualInput(true);
    }
  };

  const handleManualLocationSubmit = (e) => {
    e.preventDefault();
    const lat = parseFloat(manualLocation.lat);
    const lon = parseFloat(manualLocation.lon);
    
    if (isNaN(lat) || isNaN(lon)) {
      setLocationError('Please enter valid latitude and longitude values.');
      return;
    }
    
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      setLocationError('Invalid coordinates. Latitude must be between -90 and 90, longitude between -180 and 180.');
      return;
    }
    
    const location = { lat, lon };
    setUserLocation(location);
    setMapCenter([lat, lon]);
    setMapZoom(15);
    setLocationError('');
    setShowManualInput(false);
    loadHospitals(lat, lon, radiusRef.current);
  };

  const loadHospitals = async (lat, lon, radius) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await getNearbyHospitals(lat, lon, radius);
      setHospitals(response.hospitals || []);
      
      if (response.hospitals && response.hospitals.length === 0) {
        // Don't show error on zoom/pan, only on initial load
        if (userLocation) {
          setError('No hospitals found in this area. Try zooming out or moving the map.');
        }
      } else {
        setError(''); // Clear error if hospitals found
      }
    } catch (err) {
      setError(err.message);
      setHospitals([]);
      console.error('Hospitals error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRadiusChange = (newRadius) => {
    radiusRef.current = newRadius;
    if (userLocation) {
      loadHospitals(userLocation.lat, userLocation.lon, newRadius);
    }
  };

  const handleRefresh = () => {
    if (userLocation) {
      loadHospitals(userLocation.lat, userLocation.lon, radiusRef.current);
    } else {
      loadUserLocation();
    }
  };

  return (
    <div className={`w-full h-full ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Controls Panel */}
      <div className={`p-4 ${isDark ? 'bg-gray-800' : 'bg-white'} border-b shadow-sm`}>
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex-1">
            <h2 className="text-xl font-semibold mb-2 flex items-center gap-2">
              <MapPin className="text-green-600" size={24} />
              Nearby Hospitals
            </h2>
            
            {locationLoading && !userLocation && (
              <div className="mb-2 p-2 bg-blue-100 border border-blue-400 text-blue-800 rounded text-sm flex items-center gap-2">
                <Loader2 className="animate-spin" size={16} />
                <span>Detecting your location...</span>
              </div>
            )}

            {locationError && (
              <div className="mb-2 p-2 bg-yellow-100 border border-yellow-400 text-yellow-800 rounded text-sm flex items-center gap-2">
                <AlertCircle size={16} />
                <span>{locationError}</span>
              </div>
            )}

            {userLocation && (
              <p className="text-sm text-gray-600 mb-2">
                Your location: {userLocation.lat.toFixed(6)}, {userLocation.lon.toFixed(6)}
              </p>
            )}

            {!userLocation && !locationLoading && (
              <div className="mb-2">
                <button
                  onClick={() => setShowManualInput(!showManualInput)}
                  className="text-sm text-blue-600 hover:underline"
                >
                  {showManualInput ? 'Hide' : 'Enter location manually'}
                </button>
                {showManualInput && (
                  <form onSubmit={handleManualLocationSubmit} className="mt-2 flex gap-2">
                    <input
                      type="text"
                      placeholder="Latitude (e.g., 22.498509)"
                      value={manualLocation.lat}
                      onChange={(e) => setManualLocation({ ...manualLocation, lat: e.target.value })}
                      className="px-2 py-1 border rounded text-sm w-32"
                    />
                    <input
                      type="text"
                      placeholder="Longitude (e.g., 88.372019)"
                      value={manualLocation.lon}
                      onChange={(e) => setManualLocation({ ...manualLocation, lon: e.target.value })}
                      className="px-2 py-1 border rounded text-sm w-32"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                    >
                      Set Location
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-col md:flex-row gap-2">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium">Radius:</label>
              <select
                value={radiusRef.current}
                onChange={(e) => handleRadiusChange(parseInt(e.target.value))}
                className="px-3 py-1 border rounded text-sm"
                disabled={loading}
              >
                <option value={1000}>1 km</option>
                <option value={3000}>3 km</option>
                <option value={5000}>5 km</option>
                <option value={10000}>10 km</option>
                <option value={20000}>20 km</option>
              </select>
            </div>
            
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={16} />
                  Loading...
                </>
              ) : (
                'Refresh'
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-3 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm flex items-center gap-2">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {!error && hospitals.length > 0 && (
          <div className="mt-3 text-sm text-gray-600">
            Found <strong>{hospitals.length}</strong> hospital{hospitals.length !== 1 ? 's' : ''} within {radiusRef.current / 1000} km
          </div>
        )}
      </div>

      {/* Map Container */}
      <div className="relative" style={{ height: '600px', width: '100%' }}>
        {loading && (
          <div className="absolute inset-0 bg-black bg-opacity-20 z-[1000] flex items-center justify-center">
            <div className="bg-white rounded-lg p-4 shadow-lg flex items-center gap-3">
              <Loader2 className="animate-spin text-green-600" size={24} />
              <span className="font-medium">Loading hospitals...</span>
            </div>
          </div>
        )}

        <SafeMapContainer
            center={mapCenter}
            zoom={mapZoom}
            mapKey={componentIdRef.current}
            onMapCreated={(mapInstance) => {
              const componentId = componentIdRef.current;
              
              // Prevent double initialization
              if (mapInstances.has(componentId)) {
                try {
                  mapInstance.remove();
                } catch (e) {
                  // Ignore errors
                }
                return;
              }
              
              // Clean up any existing map instance for this component
              if (mapInstanceRef.current && mapInstanceRef.current !== mapInstance) {
                try {
                  mapInstanceRef.current.remove();
                } catch (e) {
                  // Ignore errors when removing old instance
                }
              }
              
              // Store the map instance
              mapInstanceRef.current = mapInstance;
              mapInstances.set(componentId, mapInstance);
            }}
          >
          <MapViewUpdater 
            center={mapCenter} 
            zoom={mapZoom} 
            onViewChange={handleMapViewChange}
          />
          
          {/* OpenStreetMap Tile Layer */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* User Location Marker */}
          {userLocation && (
            <Marker
              position={[userLocation.lat, userLocation.lon]}
              icon={createUserIcon()}
            >
              <Popup>
                <div className="font-semibold">Your Location</div>
                <div className="text-sm text-gray-600">
                  {userLocation.lat.toFixed(6)}, {userLocation.lon.toFixed(6)}
                </div>
              </Popup>
            </Marker>
          )}

          {/* Hospital Markers */}
          {hospitals.map((hospital) => (
            <Marker
              key={hospital.id}
              position={[hospital.lat, hospital.lon]}
              icon={createHospitalIcon()}
            >
              <Popup>
                <div className="min-w-[200px]">
                  <div className="font-semibold text-lg mb-2">{hospital.name}</div>
                  <div className="text-sm space-y-1 mb-3">
                    {hospital.distanceKm && (
                      <div className="text-green-600 font-medium">
                        📍 {hospital.distanceKm} km away
                      </div>
                    )}
                    {hospital.tags?.addr && (
                      <div className="text-gray-600">
                        📍 {hospital.tags.addr}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedHospital(hospital)}
                    className="w-full px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm font-medium"
                  >
                    View Details
                  </button>
                </div>
              </Popup>
            </Marker>
            ))}
          </SafeMapContainer>
      </div>

      {/* Hospital Details Side Panel */}
      {selectedHospital && (
        <div className={`fixed right-0 top-0 h-full w-full md:w-96 ${isDark ? 'bg-gray-800' : 'bg-white'} shadow-2xl z-[2000] overflow-y-auto`}>
          <div className={`sticky top-0 ${isDark ? 'bg-gray-800' : 'bg-white'} border-b p-4 flex items-center justify-between`}>
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Building2 className="text-green-600" size={24} />
              Hospital Details
            </h3>
            <button
              onClick={() => setSelectedHospital(null)}
              className={`p-2 rounded-full hover:bg-gray-200 ${isDark ? 'hover:bg-gray-700' : ''} transition`}
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Hospital Name */}
            <div>
              <h2 className="text-2xl font-bold mb-2">{selectedHospital.name}</h2>
              {selectedHospital.distanceKm && (
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {selectedHospital.distanceKm} km away from your location
                </p>
              )}
            </div>

            {/* Location */}
            <div>
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <MapPin className="text-green-600" size={18} />
                Location
              </h3>
              {selectedHospital.tags?.addr ? (
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                  {selectedHospital.tags.addr}
                </p>
              ) : (
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-2`}>
                  Address not available
                </p>
              )}
              <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                Coordinates: {selectedHospital.lat.toFixed(6)}, {selectedHospital.lon.toFixed(6)}
              </p>
              <a
                href={`https://www.google.com/maps?q=${selectedHospital.lat},${selectedHospital.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-sm"
              >
                <Navigation size={16} />
                Open in Google Maps
              </a>
            </div>

            {/* Contact Information */}
            {(selectedHospital.tags?.phone || selectedHospital.tags?.website) && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Phone className="text-green-600" size={18} />
                  Contact Information
                </h3>
                <div className="space-y-3">
                  {selectedHospital.tags?.phone && (
                    <div>
                      <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Phone</p>
                      <a
                        href={`tel:${selectedHospital.tags.phone}`}
                        className={`flex items-center gap-2 text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'} hover:underline`}
                      >
                        <Phone size={16} />
                        {selectedHospital.tags.phone}
                      </a>
                    </div>
                  )}
                  {selectedHospital.tags?.website && (
                    <div>
                      <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'} mb-1`}>Website</p>
                      <a
                        href={selectedHospital.tags.website.startsWith('http') ? selectedHospital.tags.website : `https://${selectedHospital.tags.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 text-sm ${isDark ? 'text-blue-400' : 'text-blue-600'} hover:underline`}
                      >
                        <Globe size={16} />
                        {selectedHospital.tags.website}
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Additional Information */}
            <div>
              <h3 className="font-semibold mb-3">Additional Information</h3>
              <div className={`space-y-2 text-sm ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                {selectedHospital.tags?.emergency && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Emergency Services:</span>
                    <span className={selectedHospital.tags.emergency === 'yes' ? 'text-green-600' : 'text-gray-500'}>
                      {selectedHospital.tags.emergency === 'yes' ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                )}
                {selectedHospital.tags?.['healthcare:speciality'] && (
                  <div>
                    <span className="font-medium">Speciality:</span>
                    <span className="ml-2">{selectedHospital.tags['healthcare:speciality']}</span>
                  </div>
                )}
                {selectedHospital.tags?.operator && (
                  <div>
                    <span className="font-medium">Operator:</span>
                    <span className="ml-2">{selectedHospital.tags.operator}</span>
                  </div>
                )}
                {selectedHospital.tags?.opening_hours && (
                  <div>
                    <span className="font-medium">Opening Hours:</span>
                    <span className="ml-2">{selectedHospital.tags.opening_hours}</span>
                  </div>
                )}
                {selectedHospital.tags?.wheelchair && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Wheelchair Accessible:</span>
                    <span className={selectedHospital.tags.wheelchair === 'yes' ? 'text-green-600' : 'text-gray-500'}>
                      {selectedHospital.tags.wheelchair === 'yes' ? 'Yes' : 'No'}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="pt-4 border-t space-y-2">
              <button
                onClick={() => {
                  const url = `https://www.google.com/search?q=${encodeURIComponent(selectedHospital.name + ' hospital')}`;
                  window.open(url, '_blank');
                }}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition flex items-center justify-center gap-2"
              >
                <ExternalLink size={16} />
                Search on Google
              </button>
              {selectedHospital.tags?.phone && (
                <a
                  href={`tel:${selectedHospital.tags.phone}`}
                  className="block w-full px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-center"
                >
                  Call Hospital
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Overlay when panel is open */}
      {selectedHospital && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[1999] md:hidden"
          onClick={() => setSelectedHospital(null)}
        />
      )}
    </div>
  );
};

export default MapWithHospitals;

