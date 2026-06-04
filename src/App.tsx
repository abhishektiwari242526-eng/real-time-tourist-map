import { useEffect, useRef, useState, useCallback } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  Compass, MapPin, Navigation, AlertTriangle, Loader2, Menu, X,
  LocateFixed, ChevronRight, Star, Clock, IndianRupee, Calendar,
  Layers, Crosshair, Search, Map, Route
} from 'lucide-react';
import { TOURIST_PLACES, NEARBY_PLACES, CATEGORY_CONFIG, type Place, type PlaceCategory, type NearbyPlace } from './data/places';

const INDIA_BOUNDS: maplibregl.LngLatBoundsLike = [[67.0, 6.0], [98.0, 37.0]];

function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Generate gradient image placeholder based on category
function getPlaceGradient(category: PlaceCategory): string {
  const gradients: Record<string, string> = {
    monument: 'linear-gradient(135deg, #f59e0b, #d97706, #b45309)',
    temple: 'linear-gradient(135deg, #f97316, #ea580c, #c2410c)',
    fort: 'linear-gradient(135deg, #ef4444, #dc2626, #b91c1c)',
    beach: 'linear-gradient(135deg, #06b6d4, #0891b2, #0e7490)',
    'hill-station': 'linear-gradient(135deg, #10b981, #059669, #047857)',
    wildlife: 'linear-gradient(135deg, #16a34a, #15803d, #166534)',
    museum: 'linear-gradient(135deg, #a855f7, #9333ea, #7e22ce)',
    garden: 'linear-gradient(135deg, #84cc16, #65a30d, #4d7c0f)',
    lake: 'linear-gradient(135deg, #3b82f6, #2563eb, #1d4ed8)',
    mosque: 'linear-gradient(135deg, #14b8a6, #0d9488, #0f766e)',
    church: 'linear-gradient(135deg, #6366f1, #4f46e5, #4338ca)',
    palace: 'linear-gradient(135deg, #ec4899, #db2777, #be185d)',
    waterfall: 'linear-gradient(135deg, #0ea5e9, #0284c7, #0369a1)',
    cave: 'linear-gradient(135deg, #78716c, #57534e, #44403c)',
    market: 'linear-gradient(135deg, #eab308, #ca8a04, #a16207)',
  };
  return gradients[category] || 'linear-gradient(135deg, #6366f1, #8b5cf6)';
}

function findNearbyTouristPlaces(lat: number, lng: number, maxKm = 100): NearbyPlace[] {
  return TOURIST_PLACES
    .map(p => ({
      name: p.name, lat: p.lat, lng: p.lng,
      type: `${p.icon} ${p.category.charAt(0).toUpperCase() + p.category.slice(1)}`,
      distance: `${getDistance(lat, lng, p.lat, p.lng).toFixed(1)} km`,
      _dist: getDistance(lat, lng, p.lat, p.lng),
    }))
    .filter(p => p._dist <= maxKm)
    .sort((a, b) => a._dist - b._dist)
    .map(({ _dist, ...rest }) => rest);
}

async function fetchNearbyPOIs(lat: number, lng: number, radius = 3000): Promise<NearbyPlace[]> {
  const query = `[out:json][timeout:15];(nwr["tourism"="attraction"](around:${radius},${lat},${lng});nwr["tourism"="museum"](around:${radius},${lat},${lng});nwr["tourism"="viewpoint"](around:${radius},${lat},${lng});nwr["historic"](around:${radius},${lat},${lng});nwr["amenity"="place_of_worship"](around:${radius},${lat},${lng});nwr["leisure"="park"](around:${radius},${lat},${lng});nwr["natural"="beach"](around:${radius},${lat},${lng});nwr["natural"="waterfall"](around:${radius},${lat},${lng}););out center body qt 30;`;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: `data=${encodeURIComponent(query)}`, signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.elements || []).filter((el: any) => el.tags?.name).slice(0, 20).map((el: any) => {
      const elLat = el.lat ?? el.center?.lat ?? 0;
      const elLng = el.lon ?? el.center?.lon ?? 0;
      const tags = el.tags || {};
      let typeLabel = tags.tourism || tags.historic || tags.amenity || tags.natural || tags.leisure || 'Place';
      typeLabel = typeLabel.replace(/_/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase());
      return { name: tags.name || tags['name:en'] || 'Unknown', lat: elLat, lng: elLng, type: typeLabel, distance: `${getDistance(lat, lng, elLat, elLng).toFixed(1)} km` };
    }).filter((p: NearbyPlace) => p.lat !== 0 && p.lng !== 0);
  } catch { return []; }
}

async function getCombinedNearby(lat: number, lng: number, radius = 5000, maxKm = 100): Promise<NearbyPlace[]> {
  const [dbPlaces, pois] = await Promise.all([Promise.resolve(findNearbyTouristPlaces(lat, lng, maxKm)), fetchNearbyPOIs(lat, lng, radius)]);
  const seen = new Set<string>();
  const combined: NearbyPlace[] = [];
  for (const p of [...dbPlaces, ...pois]) {
    const key = p.name.toLowerCase().trim();
    if (!seen.has(key) && p.lat !== 0 && p.lng !== 0) { seen.add(key); combined.push(p); }
  }
  return combined;
}

// Fetch route from OSRM
async function fetchRoute(fromLat: number, fromLng: number, toLat: number, toLng: number): Promise<{ coords: [number, number][]; distance: string; duration: string } | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=full&geometries=geojson`, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.routes || data.routes.length === 0) return null;
    const route = data.routes[0];
    const coords = route.geometry.coordinates.map((c: number[]) => [c[0], c[1]] as [number, number]);
    const dist = route.distance > 1000 ? `${(route.distance / 1000).toFixed(1)} km` : `${Math.round(route.distance)} m`;
    const dur = route.duration > 3600 ? `${Math.floor(route.duration / 3600)}h ${Math.round((route.duration % 3600) / 60)}m` : `${Math.round(route.duration / 60)} min`;
    return { coords, distance: dist, duration: dur };
  } catch { return null; }
}

// ─── Marker Creators ───────────────────────────────────────────

function createAvatarElement(): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.style.cssText = 'position:relative;width:52px;height:52px;cursor:pointer;';
  const glow = document.createElement('div');
  glow.style.cssText = `position:absolute;bottom:0;left:50%;transform:translateX(-50%);width:44px;height:14px;border-radius:50%;background:radial-gradient(ellipse,rgba(99,102,241,0.6),transparent);animation:pulse-glow 1.5s ease-in-out infinite;`;
  const body = document.createElement('div');
  body.style.cssText = `position:absolute;bottom:4px;left:50%;transform:translateX(-50%);width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#6366f1,#8b5cf6,#a78bfa);border:3px solid white;box-shadow:0 0 20px rgba(99,102,241,0.5),0 4px 15px rgba(99,102,241,0.6),0 2px 6px rgba(0,0,0,0.3),inset 0 -4px 8px rgba(0,0,0,0.2),inset 0 4px 8px rgba(255,255,255,0.3);display:flex;align-items:center;justify-content:center;animation:avatar-bounce 2s ease-in-out infinite;`;
  const face = document.createElement('div');
  face.style.cssText = 'font-size:20px;filter:drop-shadow(0 1px 2px rgba(0,0,0,0.3));';
  face.textContent = '🧑';
  const arrow = document.createElement('div');
  arrow.style.cssText = `position:absolute;bottom:-2px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #6366f1;filter:drop-shadow(0 2px 3px rgba(0,0,0,0.3));`;
  body.appendChild(face);
  wrapper.appendChild(glow);
  wrapper.appendChild(body);
  wrapper.appendChild(arrow);
  return wrapper;
}

function createTouristMarker(category: PlaceCategory): HTMLDivElement {
  const el = document.createElement('div');
  const cfg = CATEGORY_CONFIG[category];
  el.style.cssText = `width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.35);cursor:pointer;transition:all 0.3s cubic-bezier(0.34,1.56,0.64,1);font-size:17px;`;
  el.className = cfg.color;
  el.textContent = cfg.emoji;
  el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.4) translateY(-6px)'; el.style.boxShadow = '0 8px 25px rgba(0,0,0,0.4)'; });
  el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; el.style.boxShadow = '0 4px 12px rgba(0,0,0,0.35)'; });
  return el;
}

function createNearbyMarkerEl(color = '#f59e0b', emoji = '⭐'): HTMLDivElement {
  const el = document.createElement('div');
  el.style.cssText = `width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:2px solid white;box-shadow:0 3px 10px rgba(0,0,0,0.3);cursor:pointer;transition:all 0.3s cubic-bezier(0.34,1.56,0.64,1);font-size:12px;background:${color};`;
  el.textContent = emoji;
  el.addEventListener('mouseenter', () => { el.style.transform = 'scale(1.4) translateY(-4px)'; el.style.boxShadow = '0 6px 20px rgba(0,0,0,0.35)'; });
  el.addEventListener('mouseleave', () => { el.style.transform = 'scale(1)'; el.style.boxShadow = '0 3px 10px rgba(0,0,0,0.3)'; });
  return el;
}

// ─── Main App ──────────────────────────────────────────────────

export default function App() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const mapLoadedRef = useRef(false);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);
  const nearbyMarkersRef = useRef<maplibregl.Marker[]>([]);
  const liveNearbyMarkersRef = useRef<maplibregl.Marker[]>([]);
  const isFirstLocation = useRef(true);
  const flyToPlaceRef = useRef<((p: Place) => void) | null>(null);
  const routeSourceAdded = useRef(false);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activePlace, setActivePlace] = useState<Place | null>(null);
  const [activeCategory, setActiveCategory] = useState<PlaceCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [loadingNearby, setLoadingNearby] = useState(false);
  const [showNearby, setShowNearby] = useState(false);
  const [show3D, setShow3D] = useState(true);
  const [selectedTab, setSelectedTab] = useState<'places' | 'nearby' | 'nearbyMe'>('places');
  const [liveNearbyPlaces, setLiveNearbyPlaces] = useState<NearbyPlace[]>([]);
  const [loadingLiveNearby, setLoadingLiveNearby] = useState(false);
  const [showLiveNearby, setShowLiveNearby] = useState(false);
  const [liveNearbyRadius, setLiveNearbyRadius] = useState(50);
  const [showGestureHelp, setShowGestureHelp] = useState(false);
  const [lastGesture, setLastGesture] = useState<string>('');
  const hasFetchedLiveNearby = useRef(false);

  // Routing
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);
  const [routingTo, setRoutingTo] = useState<Place | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const filteredPlaces = TOURIST_PLACES.filter(p => {
    const matchCat = activeCategory === 'all' || p.category === activeCategory;
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.city.toLowerCase().includes(searchQuery.toLowerCase()) || p.state.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  const clearNearbyMarkers = useCallback(() => { nearbyMarkersRef.current.forEach(m => m.remove()); nearbyMarkersRef.current = []; }, []);
  const clearLiveNearbyMarkers = useCallback(() => { liveNearbyMarkersRef.current.forEach(m => m.remove()); liveNearbyMarkersRef.current = []; }, []);

  const showPlacesOnMap = useCallback((places: NearbyPlace[], markerColor: string, emoji: string, targetRef: React.MutableRefObject<maplibregl.Marker[]>) => {
    targetRef.current.forEach(m => m.remove());
    targetRef.current = [];
    if (!mapRef.current) return;
    places.forEach(np => {
      const el = createNearbyMarkerEl(markerColor, emoji);
      const popup = new maplibregl.Popup({ offset: 20, maxWidth: '220px' }).setHTML(`<div style="padding:6px;font-family:system-ui;"><strong style="font-size:12px;">${np.name}</strong><br/><span style="font-size:10px;color:#666;">${np.type} · ${np.distance}</span></div>`);
      const marker = new maplibregl.Marker({ element: el }).setLngLat([np.lng, np.lat]).setPopup(popup).addTo(mapRef.current!);
      targetRef.current.push(marker);
    });
  }, []);

  // ─── Route to place ────────────────────────────────────────
  const getRouteToPlace = useCallback((place: Place) => {
    if (!userLocation || !mapRef.current) return;
    setLoadingRoute(true);
    setRoutingTo(place);
    fetchRoute(userLocation.lat, userLocation.lng, place.lat, place.lng).then(result => {
      setLoadingRoute(false);
      if (!result || !mapRef.current) return;
      setRouteInfo({ distance: result.distance, duration: result.duration });

      if (!routeSourceAdded.current && mapRef.current.isStyleLoaded()) {
        try {
          mapRef.current.addSource('route-source', { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } } });
          mapRef.current.addLayer({ id: 'route-line', type: 'line', source: 'route-source', paint: { 'line-color': '#6366f1', 'line-width': 6, 'line-opacity': 0.8 }, layout: { 'line-cap': 'round', 'line-join': 'round' } });
          mapRef.current.addLayer({ id: 'route-line-shadow', type: 'line', source: 'route-source', paint: { 'line-color': '#4338ca', 'line-width': 10, 'line-opacity': 0.3 }, layout: { 'line-cap': 'round', 'line-join': 'round' } });
          mapRef.current.moveLayer('route-line-shadow', 'route-line');
          routeSourceAdded.current = true;
        } catch { /* */ }
      }
      if (routeSourceAdded.current && mapRef.current.isStyleLoaded()) {
        try {
          const src = mapRef.current.getSource('route-source') as any;
          if (src) src.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: result.coords } });
        } catch { /* */ }
      }

      // Fit map to route bounds
      const bounds = new maplibregl.LngLatBounds();
      result.coords.forEach(c => bounds.extend(c as [number, number]));
      mapRef.current.fitBounds(bounds, { padding: 80, duration: 1500 });
    });
  }, [userLocation]);

  const clearRoute = useCallback(() => {
    setRouteInfo(null);
    setRoutingTo(null);
    if (routeSourceAdded.current && mapRef.current?.isStyleLoaded()) {
      try {
        const src = mapRef.current.getSource('route-source') as any;
        if (src) src.setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [] } });
      } catch { /* */ }
    }
  }, []);

  // ─── Fly to place ──────────────────────────────────────────
  const flyToPlace = useCallback((place: Place) => {
    setActivePlace(place);
    setSelectedTab('places');
    if (mapRef.current) {
      mapRef.current.flyTo({ center: [place.lng, place.lat], zoom: 15.5, pitch: show3D ? place.pitch : 0, bearing: show3D ? place.bearing : 0, duration: 2000, essential: true });
    }
    setLoadingNearby(true);
    setNearbyPlaces([]);
    getCombinedNearby(place.lat, place.lng, 3000, 50).then(combined => {
      const curated = NEARBY_PLACES[place.id] || [];
      const seen = new Set<string>();
      const all: NearbyPlace[] = [];
      for (const p of [...curated, ...combined]) { const k = p.name.toLowerCase().trim(); if (!seen.has(k)) { seen.add(k); all.push(p); } }
      setNearbyPlaces(all);
      setLoadingNearby(false);
      if (showNearby) showPlacesOnMap(all, '#f59e0b', '⭐', nearbyMarkersRef);
    });
    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [show3D, showNearby, showPlacesOnMap]);

  flyToPlaceRef.current = flyToPlace;

  // ─── Initialize Map (ONLY ONCE) ────────────────────────────
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: 'https://tiles.openfreemap.org/styles/bright',
      center: [78.9629, 22.5937], zoom: 4.8, pitch: 30, bearing: 0,
      maxBounds: INDIA_BOUNDS, minZoom: 4, maxZoom: 18,
      dragPan: true, dragRotate: true, scrollZoom: true, touchZoomRotate: true,
      doubleClickZoom: true, boxZoom: true, keyboard: true, cooperativeGestures: true,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true, showZoom: true, showCompass: true }), 'bottom-right');

    map.on('load', () => {
      mapLoadedRef.current = true;
      const style = map.getStyle();
      const vectorSourceId = Object.keys(style.sources || {}).find(id => (style.sources[id] as any)?.type === 'vector');
      if (vectorSourceId) {
        const layers = style.layers || [];
        let labelLayerId: string | undefined;
        for (let i = 0; i < layers.length; i++) { if (layers[i].type === 'symbol' && (layers[i].layout as any)?.['text-field']) { labelLayerId = layers[i].id; break; } }
        try {
          map.addLayer({ id: '3d-buildings', source: vectorSourceId, 'source-layer': 'building', type: 'fill-extrusion', minzoom: 13, paint: { 'fill-extrusion-color': ['interpolate', ['linear'], ['get', 'render_height'], 0, '#e2e8f0', 50, '#cbd5e1', 150, '#94a3b8', 300, '#64748b'], 'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, ['get', 'render_height']], 'fill-extrusion-base': ['case', ['>=', ['get', 'zoom'], 15], ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': 0.9 } }, labelLayerId);
        } catch { /* */ }
      }
      TOURIST_PLACES.forEach(place => {
        const el = createTouristMarker(place.category);
        const popup = new maplibregl.Popup({ offset: 25, maxWidth: '250px' }).setHTML(`<div style="padding:4px;font-family:system-ui;max-width:220px;"><div style="font-size:13px;font-weight:700;color:#1e293b;margin-bottom:2px;">${place.icon} ${place.name}</div><div style="font-size:10px;color:#64748b;">${place.city}, ${place.state}</div><div style="display:flex;align-items:center;gap:4px;margin-top:4px;"><span style="color:#f59e0b;font-size:11px;">★ ${place.rating}</span><span style="color:#94a3b8;font-size:10px;">· ${place.category}</span></div></div>`);
        el.addEventListener('click', () => { flyToPlaceRef.current?.(place); });
        new maplibregl.Marker({ element: el }).setLngLat([place.lng, place.lat]).setPopup(popup).addTo(map);
      });
    });

    return () => { map.remove(); mapRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Watch user geolocation (Accurate Real-Time) ───────────
  useEffect(() => {
    let watchId: number | null = null;
    if ('geolocation' in navigator) {
      setLoadingLocation(true);
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setLoadingLocation(false);
          setLocationError(null);
          if (mapRef.current) {
            if (!userMarkerRef.current) {
              const el = createAvatarElement();
              const popup = new maplibregl.Popup({ offset: 30 }).setHTML(`<div style="padding:8px;font-family:system-ui;font-size:13px;"><strong>📍 You are here</strong><br/><span style="font-size:11px;color:#666;">Accuracy: ±${Math.round(pos.coords.accuracy)}m</span></div>`);
              userMarkerRef.current = new maplibregl.Marker({ element: el }).setLngLat([longitude, latitude]).setPopup(popup).addTo(mapRef.current);
              if (isFirstLocation.current) { mapRef.current.flyTo({ center: [longitude, latitude], zoom: 14, pitch: 45 }); isFirstLocation.current = false; }
            } else { userMarkerRef.current.setLngLat([longitude, latitude]); }
          }
        },
        (err) => {
          setLoadingLocation(false);
          if (err.code === err.PERMISSION_DENIED) setLocationError('Location permission denied. Enable it in browser settings.');
          else setLocationError('Unable to fetch location. Please try again.');
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
      );
    } else { setLoadingLocation(false); setLocationError('Geolocation not supported.'); }
    return () => { if (watchId !== null) navigator.geolocation.clearWatch(watchId); };
  }, []);

  // ─── Auto-fetch nearby when location detected ──────────────
  useEffect(() => {
    if (userLocation && !hasFetchedLiveNearby.current) {
      hasFetchedLiveNearby.current = true;
      setLoadingLiveNearby(true);
      getCombinedNearby(userLocation.lat, userLocation.lng, 5000, liveNearbyRadius).then(results => { setLiveNearbyPlaces(results); setLoadingLiveNearby(false); if (showLiveNearby) showPlacesOnMap(results, '#10b981', '📌', liveNearbyMarkersRef); });
    }
  }, [userLocation, liveNearbyRadius, showLiveNearby, showPlacesOnMap]);

  const fetchLiveNearby = useCallback(() => {
    if (!userLocation) return;
    setLoadingLiveNearby(true); clearLiveNearbyMarkers();
    getCombinedNearby(userLocation.lat, userLocation.lng, 5000, liveNearbyRadius).then(results => { setLiveNearbyPlaces(results); setLoadingLiveNearby(false); if (showLiveNearby) showPlacesOnMap(results, '#10b981', '📌', liveNearbyMarkersRef); });
  }, [userLocation, liveNearbyRadius, showLiveNearby, showPlacesOnMap, clearLiveNearbyMarkers]);

  const toggleLiveNearby = useCallback(() => {
    setShowLiveNearby(prev => { const next = !prev; if (next && liveNearbyPlaces.length > 0) showPlacesOnMap(liveNearbyPlaces, '#10b981', '📌', liveNearbyMarkersRef); else clearLiveNearbyMarkers(); return next; });
  }, [liveNearbyPlaces, showPlacesOnMap, clearLiveNearbyMarkers]);

  const toggleNearby = useCallback(() => {
    setShowNearby(prev => { const next = !prev; if (next && nearbyPlaces.length > 0) showPlacesOnMap(nearbyPlaces, '#f59e0b', '⭐', nearbyMarkersRef); else clearNearbyMarkers(); return next; });
  }, [nearbyPlaces, showPlacesOnMap, clearNearbyMarkers]);

  const flyToUser = () => { if (userLocation && mapRef.current) mapRef.current.flyTo({ center: [userLocation.lng, userLocation.lat], zoom: 15, pitch: 45, bearing: 0 }); };
  const toggle3D = () => { setShow3D(!show3D); if (mapRef.current) mapRef.current.easeTo({ pitch: !show3D ? 45 : 0, bearing: !show3D ? -17 : 0, duration: 800 }); };

  const resetView = () => {
    if (mapRef.current) mapRef.current.flyTo({ center: [78.9629, 22.5937], zoom: 4.8, pitch: 30, duration: 2000 });
    setActivePlace(null); setNearbyPlaces([]); clearNearbyMarkers(); setShowNearby(false);
    clearLiveNearbyMarkers(); setShowLiveNearby(false); clearRoute();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!mapRef.current) return;
      const pan = 100;
      switch (e.key) {
        case 'ArrowUp': e.preventDefault(); mapRef.current.panBy([0, -pan], { duration: 300 }); setLastGesture('⬆️ Pan North'); break;
        case 'ArrowDown': e.preventDefault(); mapRef.current.panBy([0, pan], { duration: 300 }); setLastGesture('⬇️ Pan South'); break;
        case 'ArrowLeft': e.preventDefault(); mapRef.current.panBy([-pan, 0], { duration: 300 }); setLastGesture('⬅️ Pan West'); break;
        case 'ArrowRight': e.preventDefault(); mapRef.current.panBy([pan, 0], { duration: 300 }); setLastGesture('➡️ Pan East'); break;
        case '+': case '=': mapRef.current.zoomIn(); setLastGesture('🔍+ Zoom In'); break;
        case '-': mapRef.current.zoomOut(); setLastGesture('🔍- Zoom Out'); break;
        case 'r': case 'R': mapRef.current.resetNorth(); setLastGesture('🧭 Reset North'); break;
        case 'g': case 'G': setShowGestureHelp(prev => !prev); break;
      }
      setTimeout(() => setLastGesture(''), 2000);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Map gesture feedback
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const show = (t: string) => { setLastGesture(t); setTimeout(() => setLastGesture(''), 1800); };
    const onDrag = () => show('👆 Panning Map');
    const onZoom = () => show('🔍 Zooming');
    const onRotate = () => show('🔄 Rotating');
    const onPitch = () => show('📐 Tilting 3D');
    map.on('dragstart', onDrag); map.on('zoomstart', onZoom); map.on('rotatestart', onRotate); map.on('pitchstart', onPitch);
    return () => { map.off('dragstart', onDrag); map.off('zoomstart', onZoom); map.off('rotatestart', onRotate); map.off('pitchstart', onPitch); };
  }, []);

  // Inject styles
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    const style = document.createElement('style');
    style.textContent = `
      * { font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif; }
      @keyframes avatar-bounce { 0%,100%{transform:translateX(-50%) translateY(0)} 50%{transform:translateX(-50%) translateY(-8px)} }
      @keyframes pulse-glow { 0%,100%{opacity:0.5;transform:translateX(-50%) scale(1)} 50%{opacity:1;transform:translateX(-50%) scale(1.5)} }
      @keyframes slide-up { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
      @keyframes shimmer { 0%{background-position:-200% 0} 100%{background-position:200% 0} }
      @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
      @keyframes pulse-ring { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(2);opacity:0} }
      .maplibregl-popup-content { border-radius:16px!important; box-shadow:0 12px 40px rgba(0,0,0,0.2)!important; padding:0!important; overflow:hidden; }
      .maplibregl-popup-tip { border-top-color:white!important; }
      ::-webkit-scrollbar { width:6px; }
      ::-webkit-scrollbar-track { background:transparent; }
      ::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:10px; }
      .place-card { transition: all 0.3s cubic-bezier(0.34,1.56,0.64,1); }
      .place-card:hover { transform: translateY(-4px) scale(1.01); }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); document.head.removeChild(link); };
  }, []);

  const usedCategories = [...new Set(TOURIST_PLACES.map(p => p.category))];

  // ─── Nearby Me content ─────────────────────────────────────
  const renderNearbyMe = () => {
    if (!userLocation && !locationError) return (
      <div className="text-center py-14 text-slate-400">
        <Loader2 className="w-12 h-12 mx-auto mb-3 animate-spin opacity-50" />
        <p className="text-base font-bold">Detecting your location...</p>
        <p className="text-sm mt-1.5">Please allow location access</p>
      </div>
    );
    if (locationError) return (
      <div className="text-center py-14 text-red-400">
        <AlertTriangle className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p className="text-base font-bold">Location access denied</p>
        <p className="text-sm mt-1.5 text-slate-400">Enable location in browser settings</p>
      </div>
    );
    const touristResults = liveNearbyPlaces.filter(p => TOURIST_PLACES.some(tp => tp.name === p.name));
    const poiResults = liveNearbyPlaces.filter(p => !TOURIST_PLACES.some(tp => tp.name === p.name));
    return (
      <div className="p-4 space-y-3">
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-4 border-2 border-emerald-100">
          <div className="flex items-center gap-3 mb-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white text-lg shadow-lg">🧑</div>
              <div className="absolute -inset-1 rounded-full border-2 border-emerald-400 animate-ping opacity-30" />
            </div>
            <div>
              <p className="text-sm font-extrabold text-emerald-800">Your Live Location</p>
              <p className="text-xs text-emerald-600 font-medium">{userLocation?.lat.toFixed(4)}°N, {userLocation?.lng.toFixed(4)}°E</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={fetchLiveNearby} disabled={loadingLiveNearby} className="flex-1 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md">
              {loadingLiveNearby ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}{loadingLiveNearby ? 'Searching...' : 'Search Nearby'}
            </button>
            <select value={liveNearbyRadius} onChange={e => { setLiveNearbyRadius(Number(e.target.value)); hasFetchedLiveNearby.current = false; }} className="px-3 py-2.5 bg-white border-2 border-emerald-200 rounded-xl text-sm font-bold text-emerald-700 shadow-sm">
              <option value={25}>25 km</option><option value={50}>50 km</option><option value={100}>100 km</option><option value={200}>200 km</option>
            </select>
            <button onClick={toggleLiveNearby} className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 shadow-sm ${showLiveNearby ? 'bg-amber-500 text-white shadow-md' : 'bg-white border-2 border-emerald-200 text-emerald-700'}`}>
              <Layers className="w-4 h-4" />{showLiveNearby ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>
        {loadingLiveNearby ? (
          <div className="text-center py-10"><Loader2 className="w-8 h-8 animate-spin text-emerald-500 mx-auto mb-3" /><p className="text-sm text-slate-600 font-medium">Finding places near you...</p></div>
        ) : (
          <>
            {touristResults.length > 0 && (
              <div>
                <p className="text-xs text-orange-600 font-extrabold uppercase tracking-wider mb-3 flex items-center gap-1.5"><Star className="w-4 h-4 fill-orange-500 text-orange-500" /> Famous Places Near You ({touristResults.length})</p>
                {touristResults.map((np, i) => {
                  const mp = TOURIST_PLACES.find(tp => tp.name === np.name);
                  return (<div key={`t-${i}`} onClick={() => { if (mp) flyToPlace(mp); else if (mapRef.current) mapRef.current.flyTo({ center: [np.lng, np.lat], zoom: 15, pitch: 45, duration: 1500 }); }} className="place-card cursor-pointer rounded-2xl border-2 border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-4 flex gap-4 items-center hover:shadow-xl hover:border-orange-400 transition-all mb-3" style={{ animation: `slide-up 0.3s ease-out ${i * 0.05}s both` }}>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-xl flex-shrink-0 shadow-md text-white">{mp?.icon || '🏛️'}</div>
                    <div className="flex-1 min-w-0"><h4 className="text-base font-extrabold text-slate-800 truncate">{np.name}</h4><p className="text-sm text-orange-600 font-bold">{np.type}</p><p className="text-xs text-slate-500 font-medium mt-0.5">{np.distance} from you{mp ? ` · ★ ${mp.rating}` : ''}</p></div>
                    <ChevronRight className="w-5 h-5 text-orange-300" />
                  </div>);
                })}
              </div>
            )}
            {poiResults.length > 0 && (
              <div>
                <p className="text-xs text-emerald-600 font-extrabold uppercase tracking-wider mb-3 flex items-center gap-1.5"><MapPin className="w-4 h-4" /> Other Places Nearby ({poiResults.length})</p>
                {poiResults.map((np, i) => (
                  <div key={`p-${i}`} onClick={() => { if (mapRef.current) mapRef.current.flyTo({ center: [np.lng, np.lat], zoom: 16, pitch: 45, duration: 1500 }); }} className="place-card cursor-pointer rounded-2xl border-2 border-emerald-100 bg-white p-4 flex gap-4 items-center hover:shadow-xl hover:border-emerald-300 transition-all mb-3" style={{ animation: `slide-up 0.3s ease-out ${(i + touristResults.length) * 0.05}s both` }}>
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-100 to-green-100 flex items-center justify-center text-xl flex-shrink-0 shadow-sm">📌</div>
                    <div className="flex-1 min-w-0"><h4 className="text-base font-extrabold text-slate-800 truncate">{np.name}</h4><p className="text-sm text-emerald-600 font-bold">{np.type}</p><p className="text-xs text-slate-500 font-medium mt-0.5">{np.distance} from you</p></div>
                    <ChevronRight className="w-5 h-5 text-emerald-300" />
                  </div>
                ))}
              </div>
            )}
            {touristResults.length === 0 && poiResults.length === 0 && (
              <div className="text-center py-10 text-slate-400"><MapPin className="w-10 h-10 mx-auto mb-3 opacity-50" /><p className="text-sm font-medium">No places found within {liveNearbyRadius}km</p></div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-900">
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Header */}
      <header className="absolute top-3 left-3 right-3 md:right-auto md:max-w-lg z-20">
        <div className="flex items-center gap-3 bg-slate-900/90 backdrop-blur-xl text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700/50">
          <div className="p-2 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl shadow-lg shadow-orange-500/30">
            <Compass className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-orange-400 via-white to-green-400 bg-clip-text text-transparent">🇮🇳 Incredible India</h1>
            <p className="text-xs text-slate-400 mt-0.5">{TOURIST_PLACES.length} places · 3D Buildings · Live GPS · Routes</p>
          </div>
          {loadingLocation && <div className="flex items-center gap-1.5 px-2.5 py-1 bg-indigo-600/30 border border-indigo-500/40 rounded-full"><Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" /><span className="text-[10px] font-bold text-indigo-300">GPS</span></div>}
          {!loadingLocation && !locationError && userLocation && <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-600/30 border border-emerald-500/40 rounded-full"><div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" /><span className="text-[10px] font-bold text-emerald-300">LIVE</span></div>}
          {locationError && <div className="flex items-center gap-1.5 px-2.5 py-1 bg-red-600/30 border border-red-500/40 rounded-full"><AlertTriangle className="w-3.5 h-3.5 text-red-400" /><span className="text-[10px] font-bold text-red-300">OFF</span></div>}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-slate-800 rounded-lg transition md:hidden">{sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`absolute top-[80px] bottom-3 left-3 w-[calc(100%-1.5rem)] md:w-[520px] bg-white/95 backdrop-blur-xl z-10 rounded-2xl shadow-2xl border border-slate-200/60 flex flex-col transition-all duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-[110%] md:translate-x-0'}`}>
        {/* Search */}
        <div className="p-4 border-b border-slate-100 flex-shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" placeholder="Search places, cities, states..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400 transition font-medium" />
          </div>
        </div>
        {/* Categories */}
        <div className="px-4 py-2.5 border-b border-slate-100 flex-shrink-0 overflow-x-auto">
          <div className="flex gap-1.5 pb-1">
            <button onClick={() => setActiveCategory('all')} className={`flex-shrink-0 px-3.5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 ${activeCategory === 'all' ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>All ({TOURIST_PLACES.length})</button>
            {usedCategories.map(cat => {
              const count = TOURIST_PLACES.filter(p => p.category === cat).length;
              const cfg = CATEGORY_CONFIG[cat];
              return <button key={cat} onClick={() => setActiveCategory(cat)} className={`flex-shrink-0 px-3.5 py-2 rounded-full text-sm font-bold transition-all hover:scale-105 flex items-center gap-1 ${activeCategory === cat ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>{cfg.emoji} {cfg.label} ({count})</button>;
            })}
          </div>
        </div>
        {/* Tabs */}
        <div className="px-4 py-2.5 bg-slate-50/80 flex-shrink-0 flex items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button onClick={() => { setSelectedTab('places'); clearRoute(); }} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all hover:scale-105 ${selectedTab === 'places' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}><Map className="w-4 h-4 inline mr-1" />Places</button>
            <button onClick={() => { setSelectedTab('nearby'); clearRoute(); }} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all hover:scale-105 ${selectedTab === 'nearby' ? 'bg-white shadow text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}><Crosshair className="w-4 h-4 inline mr-1" />Nearby</button>
            <button onClick={() => { setSelectedTab('nearbyMe'); clearRoute(); }} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-all hover:scale-105 flex items-center gap-1 ${selectedTab === 'nearbyMe' ? 'bg-gradient-to-r from-emerald-500 to-green-500 shadow text-white' : 'text-slate-500 hover:text-slate-700'}`}><LocateFixed className="w-4 h-4" />Nearby Me</button>
          </div>
          <div className="flex items-center gap-2">
            {loadingLocation && <div className="flex items-center gap-1.5"><Loader2 className="w-4 h-4 animate-spin text-indigo-600" /><span className="text-xs font-bold text-indigo-600">GPS...</span></div>}
            {locationError && <div className="flex items-center gap-1.5"><AlertTriangle className="w-4 h-4 text-red-500" /><span className="text-xs font-bold text-red-500">No GPS</span></div>}
            {!loadingLocation && !locationError && userLocation && <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" /><span className="text-xs font-bold text-emerald-600">LIVE</span></div>}
          </div>
        </div>

        {/* Route Info Bar */}
        {routeInfo && routingTo && (
          <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-b border-indigo-100/60 flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md">
                  <Route className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold text-slate-700">Route to {routingTo.name}</p>
                  <p className="text-[10px] text-slate-500 font-medium">{routeInfo.distance} · {routeInfo.duration}</p>
                </div>
              </div>
              <button onClick={clearRoute} className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 transition-all hover:scale-105 shadow-sm">Clear</button>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {selectedTab === 'nearbyMe' ? renderNearbyMe() : selectedTab === 'places' ? (
            <div className="p-4 space-y-3">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-3">{filteredPlaces.length} places found</p>
              {filteredPlaces.map(place => (
                <div key={place.id} onClick={() => flyToPlace(place)} className={`place-card group cursor-pointer rounded-2xl border-2 p-4 flex gap-4 items-center transition-all duration-300 ${activePlace?.id === place.id ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white border-transparent shadow-xl shadow-indigo-500/25 scale-[1.02]' : 'bg-white border-slate-100 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-100/50'}`} style={{ animation: 'slide-up 0.3s ease-out' }}>
                  {/* Image / Icon */}
                  <div className={`w-16 h-16 rounded-2xl flex-shrink-0 shadow-lg overflow-hidden relative ${activePlace?.id === place.id ? 'ring-2 ring-white/50' : ''}`} style={{ background: getPlaceGradient(place.category) }}>
                    {place.image ? (
                      <img src={place.image} alt={place.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl">{place.icon}</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className={`text-base font-extrabold truncate ${activePlace?.id === place.id ? 'text-white' : 'text-slate-800'}`}>{place.name}</h3>
                      <div className={`flex items-center gap-1 text-xs font-extrabold flex-shrink-0 px-2 py-0.5 rounded-full ${activePlace?.id === place.id ? 'text-amber-200 bg-white/20' : 'text-amber-600 bg-amber-50'}`}><Star className="w-3.5 h-3.5 fill-current" /> {place.rating}</div>
                    </div>
                    <p className={`text-sm mt-1 font-medium ${activePlace?.id === place.id ? 'text-indigo-100' : 'text-slate-500'}`}>{place.city}, {place.state}</p>
                    <div className={`flex items-center gap-3 mt-1.5 text-xs font-medium ${activePlace?.id === place.id ? 'text-indigo-200' : 'text-slate-400'}`}><span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {place.timing}</span><span className="flex items-center gap-1"><IndianRupee className="w-3.5 h-3.5" /> {place.entryFee}</span></div>
                    {/* Route button */}
                    {userLocation && (
                      <button onClick={(e) => { e.stopPropagation(); getRouteToPlace(place); }} className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105 flex items-center gap-1 ${activePlace?.id === place.id ? 'bg-white/20 text-white hover:bg-white/30' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:shadow-md'}`}>
                        <Route className="w-3.5 h-3.5" /> Get Route
                      </button>
                    )}
                  </div>
                  <ChevronRight className={`w-5 h-5 flex-shrink-0 transition-all ${activePlace?.id === place.id ? 'text-white' : 'text-slate-300 group-hover:text-indigo-500 group-hover:translate-x-1'}`} />
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {!activePlace ? (
                <div className="text-center py-14 text-slate-400"><Crosshair className="w-12 h-12 mx-auto mb-3 opacity-50" /><p className="text-base font-bold">Select a place to see nearby attractions</p><p className="text-sm mt-1.5">Click any tourist place from the Places tab</p></div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs text-slate-500 font-extrabold uppercase tracking-wider">Near {activePlace.name}</p>
                    <button onClick={toggleNearby} className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all hover:scale-105 ${showNearby ? 'bg-amber-500 text-white shadow-md' : 'bg-slate-100 text-slate-600'}`}><Layers className="w-3.5 h-3.5 inline mr-1" />{showNearby ? 'Hide on Map' : 'Show on Map'}</button>
                  </div>
                  {loadingNearby ? (
                    <div className="text-center py-10"><Loader2 className="w-8 h-8 animate-spin text-indigo-500 mx-auto mb-2" /><p className="text-sm text-slate-500 font-medium">Fetching nearby places...</p></div>
                  ) : nearbyPlaces.length === 0 ? (
                    <div className="text-center py-10 text-slate-400"><MapPin className="w-10 h-10 mx-auto mb-2 opacity-50" /><p className="text-sm font-medium">No nearby places found</p></div>
                  ) : (
                    nearbyPlaces.map((np, i) => (
                      <div key={i} onClick={() => { if (mapRef.current) mapRef.current.flyTo({ center: [np.lng, np.lat], zoom: 16, pitch: 45, duration: 1500 }); }} className="place-card cursor-pointer rounded-2xl border-2 border-slate-100 bg-white p-4 flex gap-4 items-center hover:shadow-xl hover:border-slate-300 transition-all mb-3" style={{ animation: `slide-up 0.3s ease-out ${i * 0.05}s both` }}>
                        <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-xl flex-shrink-0 shadow-sm">⭐</div>
                        <div className="flex-1 min-w-0"><h4 className="text-base font-extrabold text-slate-800 truncate">{np.name}</h4><p className="text-sm text-slate-500 font-medium">{np.type} · {np.distance}</p></div>
                        <ChevronRight className="w-5 h-5 text-slate-300" />
                      </div>
                    ))
                  )}
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2 flex-shrink-0 rounded-b-2xl">
          <div className="flex gap-2">
            <button onClick={toggle3D} className={`px-3 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105 flex items-center gap-1.5 ${show3D ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-white border-2 border-slate-200 text-slate-600 hover:shadow-md'}`}><Layers className="w-4 h-4" /> 3D</button>
            {userLocation && <button onClick={flyToUser} className="p-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-600 transition-all hover:scale-105 hover:shadow-md" title="My Location"><LocateFixed className="w-5 h-5" /></button>}
          </div>
          <span className="text-xs text-slate-400 font-medium">OSM · Overpass · OSRM</span>
          <button onClick={resetView} className="p-2.5 rounded-xl bg-white border-2 border-slate-200 text-slate-600 hover:bg-slate-50 transition-all hover:scale-105 hover:shadow-md" title="Reset View"><Navigation className="w-5 h-5" /></button>
        </div>
      </aside>

      {/* Desktop sidebar toggle */}
      <button onClick={() => setSidebarOpen(!sidebarOpen)} className="absolute bottom-5 left-[532px] hidden md:flex p-2.5 bg-white border border-slate-200 rounded-full shadow-lg text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-all hover:scale-110 z-10">
        {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Gesture Indicator */}
      {lastGesture && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 backdrop-blur-xl text-white px-4 py-2 rounded-full shadow-2xl border border-slate-700/50 text-xs font-bold whitespace-nowrap" style={{ animation: 'slide-up 0.2s ease-out' }}>
          {lastGesture}
        </div>
      )}

      {/* Gesture Help Button */}
      <button onClick={() => setShowGestureHelp(!showGestureHelp)} className="absolute bottom-5 right-5 z-20 p-2.5 bg-white border border-slate-200 rounded-full shadow-lg text-slate-600 hover:text-indigo-600 hover:border-indigo-300 hover:shadow-xl transition-all hover:scale-110" title="Gesture Help (G)">
        <span className="text-lg">🤚</span>
      </button>

      {/* Active Place Detail Card with Image */}
      {activePlace && (
        <div className="absolute bottom-4 right-4 z-10 w-80 md:w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200/60 overflow-hidden" style={{ animation: 'slide-up 0.4s ease-out' }}>
          <div className="relative h-40 overflow-hidden" style={{ background: getPlaceGradient(activePlace.category) }}>
            {activePlace.image && <img src={activePlace.image} alt={activePlace.name} className="w-full h-full object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <span className="text-6xl absolute top-4 right-4 opacity-40 drop-shadow-lg" style={{ animation: 'float 3s ease-in-out infinite' }}>{activePlace.icon}</span>
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3 className="text-white font-extrabold text-xl leading-tight drop-shadow-lg">{activePlace.name}</h3>
              <p className="text-white/80 text-sm mt-1 font-medium">{activePlace.city}, {activePlace.state}</p>
            </div>
          </div>
          <div className="p-5 space-y-3">
            <p className="text-sm text-slate-600 leading-relaxed">{activePlace.description}</p>
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-3 text-center shadow-sm"><Calendar className="w-4 h-4 mx-auto text-indigo-500 mb-1" /><p className="text-[10px] text-slate-500 font-medium">Best Time</p><p className="text-xs font-extrabold text-slate-700">{activePlace.bestTime}</p></div>
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-3 text-center shadow-sm"><Clock className="w-4 h-4 mx-auto text-indigo-500 mb-1" /><p className="text-[10px] text-slate-500 font-medium">Timings</p><p className="text-xs font-extrabold text-slate-700">{activePlace.timing}</p></div>
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-3 text-center shadow-sm"><IndianRupee className="w-4 h-4 mx-auto text-indigo-500 mb-1" /><p className="text-[10px] text-slate-500 font-medium">Entry</p><p className="text-xs font-extrabold text-slate-700">{activePlace.entryFee}</p></div>
            </div>
            {userLocation && (
              <div className="flex items-center justify-between">
                <p className="text-xs text-indigo-600 font-bold flex items-center gap-1.5"><LocateFixed className="w-3.5 h-3.5" />{getDistance(userLocation.lat, userLocation.lng, activePlace.lat, activePlace.lng).toFixed(0)} km from you</p>
                <button onClick={() => getRouteToPlace(activePlace)} disabled={loadingRoute} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl text-xs font-bold hover:shadow-lg hover:shadow-indigo-500/30 transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-1.5">
                  {loadingRoute ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Route className="w-3.5 h-3.5" />}
                  {loadingRoute ? 'Finding Route...' : 'Get Route'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gesture Help Overlay */}
      {showGestureHelp && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowGestureHelp(false)}>
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-[90%] overflow-hidden" style={{ animation: 'slide-up 0.3s ease-out' }} onClick={e => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-5 text-white">
              <h2 className="text-xl font-extrabold flex items-center gap-2">🤚 Map Gestures & Controls</h2>
              <p className="text-indigo-200 text-xs mt-1">All ways to interact with the map</p>
            </div>
            <div className="p-5 space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">👆 Touch & Mouse</h3>
                <div className="space-y-2">
                  {[{ i: '↔️', a: 'Swipe / Drag', d: 'Pan in any direction' }, { i: '🔍', a: 'Pinch / Scroll', d: 'Zoom in and out' }, { i: '🔄', a: 'Rotate', d: 'Right-click drag or two-finger twist' }, { i: '📐', a: 'Tilt 3D', d: 'Ctrl+drag or two-finger drag vertical' }, { i: '👆👆', a: 'Double Tap', d: 'Quick zoom in' }].map((g, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-2.5 bg-slate-50 rounded-xl"><span className="text-xl flex-shrink-0">{g.i}</span><div><p className="text-sm font-bold text-slate-800">{g.a}</p><p className="text-[10px] text-slate-500">{g.d}</p></div></div>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">⌨️ Keyboard</h3>
                <div className="space-y-2">
                  {[{ k: '↑ ↓ ← →', a: 'Pan map' }, { k: '+ / -', a: 'Zoom in/out' }, { k: 'R', a: 'Reset North' }, { k: 'G', a: 'This help' }].map((s, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-xl"><kbd className="px-2 py-1 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-slate-700 shadow-sm">{s.k}</kbd><p className="text-xs text-slate-600">{s.a}</p></div>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end"><button onClick={() => setShowGestureHelp(false)} className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition-all hover:scale-105">Got it! ✨</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
