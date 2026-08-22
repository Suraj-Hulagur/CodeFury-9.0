import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  INDIA_INCLUSION_DATA,
  STATE_CENTROIDS,
  SCHEMES,
  UI_TRANSLATIONS,
  STATE_NAMES,
  getChoroplethColor,
} from '../india-inclusion-data';

export default function InclusionMap({ lang = 'en', t }) {
  const [selectedState, setSelectedState] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const geojsonLayerRef = useRef(null);

  const ui = UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.en;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const stateList = useMemo(() => {
    const list = Object.entries(INDIA_INCLUSION_DATA).map(([name, data]) => {
      const stateTrans = STATE_NAMES[name];
      const displayName = stateTrans ? (stateTrans[lang] || name) : name;
      return {
        id: name,
        displayName,
        englishName: name,
        pct: data.disabilityPercent,
        count: data.disabilityCount,
        color: getChoroplethColor(data.disabilityPercent),
        data,
      };
    });

    if (!searchQuery.trim()) {
      return list.sort((a, b) => a.displayName.localeCompare(b.displayName));
    }
    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (s) =>
        s.displayName.toLowerCase().includes(q) ||
        s.englishName.toLowerCase().includes(q)
    );
  }, [lang, searchQuery]);

  const selectedData = useMemo(() => {
    if (!selectedState) return null;
    const raw = INDIA_INCLUSION_DATA[selectedState];
    if (!raw) return null;
    const stateTrans = STATE_NAMES[selectedState];
    const name = stateTrans ? (stateTrans[lang] || selectedState) : selectedState;
    return { name, ...raw };
  }, [selectedState, lang]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const L = window.L;
    if (!L) return;

    // India bounds
    const indiaBounds = L.latLngBounds([6.5, 68.0], [37.5, 97.5]);

    const map = L.map(mapContainerRef.current, {
      center: [22.5, 82.0],
      zoom: 5,
      minZoom: 4,
      maxZoom: 8,
      zoomControl: true,
      maxBounds: indiaBounds.pad(0.5),
    });

    // Force Leaflet to recalculate container size (fixes flex layout issues)
    setTimeout(() => map.invalidateSize(), 200);
    setTimeout(() => map.invalidateSize(), 500);

    // Use CartoDB dark tiles to match the app's dark theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20,
    }).addTo(map);

    mapRef.current = map;

    // The map may initialize while its parent panel is hidden (display: none),
    // giving it a 0x0 size. Re-sync Leaflet whenever the container is actually shown/resized.
    const resizeObserver = new ResizeObserver(() => {
      map.invalidateSize();
      if (geojsonLayerRef.current) {
        map.fitBounds(geojsonLayerRef.current.getBounds(), { padding: [20, 20], animate: false });
      }
    });
    resizeObserver.observe(mapContainerRef.current);

    // Load GeoJSON
    fetch(`${import.meta.env.BASE_URL}india-states.geojson`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(geojson => {
        const layer = L.geoJSON(geojson, {
          style: (feature) => {
            const stateName = feature.properties.NAME_1;
            const stateData = INDIA_INCLUSION_DATA[stateName];
            const color = stateData ? getChoroplethColor(stateData.disabilityPercent) : '#6366f1';
            return {
              fillColor: color,
              weight: 1.5,
              opacity: 1,
              color: '#1e1b4b',
              fillOpacity: 0.85,
            };
          },
          onEachFeature: (feature, layer) => {
            const stateName = feature.properties.NAME_1;
            const stateData = INDIA_INCLUSION_DATA[stateName];
            if (stateData) {
              layer.bindTooltip(`<b>${stateName}</b><br>${stateData.disabilityPercent}%`, {
                sticky: true,
                direction: 'top',
                className: 'map-tooltip',
              });
            }
            layer.on('click', () => {
              setSelectedState(stateName);
            });
            layer.on('mouseover', (e) => {
              e.target.setStyle({ weight: 3, color: '#a78bfa', fillOpacity: 1.0 });
              e.target.bringToFront();
            });
            layer.on('mouseout', (e) => {
              geojsonLayerRef.current?.resetStyle(e.target);
            });
          },
        }).addTo(map);

        geojsonLayerRef.current = layer;

        // Fit map to India after GeoJSON loads
        map.fitBounds(layer.getBounds(), { padding: [20, 20], animate: false });
        // Re-fit after a small delay to ensure container is sized
        setTimeout(() => {
          map.invalidateSize();
          map.fitBounds(layer.getBounds(), { padding: [20, 20], animate: false });
        }, 300);
      })
      .catch(err => console.error('Error loading GeoJSON:', err));

    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      geojsonLayerRef.current = null;
    };
  }, []);

  const handleStateClick = (stateName) => {
    setSelectedState(stateName);
    const coords = STATE_CENTROIDS[stateName];
    if (coords && mapRef.current) {
      mapRef.current.flyTo([coords[1], coords[0]], 6, { duration: 1.2 });
    }
  };

  return (
    <div 
      className="bg-slate-900 text-white rounded-2xl overflow-hidden shadow-2xl border border-slate-800 relative"
      style={{ display: 'flex', flexDirection: 'column', height: '80vh', width: '100%' }}
    >
      {/* Top Banner */}
      <div className="bg-slate-800/90 border-b border-slate-700/80 px-6 py-4 flex items-center justify-between z-10 backdrop-blur">
        <div>
          <h2 className="text-xl font-bold text-indigo-400 flex items-center gap-2">
            <span>🗺️</span> {ui.title}
          </h2>
          <p className="text-xs text-slate-400">
            {ui.subtitle} • Census of India 2011 (C-20 / C-16) & DEPwD Schemes
          </p>
        </div>
        <button
          onClick={() => {
            if (mapRef.current && geojsonLayerRef.current) {
              mapRef.current.fitBounds(geojsonLayerRef.current.getBounds(), { padding: [20, 20] });
            }
          }}
          className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 rounded-lg transition"
        >
          🇮🇳 Reset View
        </button>
      </div>

      {/* Main Map & Directory Grid */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'row', width: '100%', position: 'relative', overflow: 'hidden' }}>
        {/* Map Viewport */}
        <div ref={mapContainerRef} style={{ flex: 1, width: '100%', height: '100%', minHeight: '400px', zIndex: 1 }} />

        {/* Floating / Collapsible Sidebar */}
        <div
          className="bg-slate-900/95 border-l border-slate-800 backdrop-blur"
          style={{ 
            transition: 'all 0.3s', 
            display: 'flex', 
            flexDirection: 'column',
            width: isSidebarOpen ? '384px' : '48px',
            minWidth: isSidebarOpen ? '384px' : '48px',
            zIndex: 5,
          }}
        >
          <div className="p-3 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
            {isSidebarOpen && (
              <span className="text-sm font-semibold text-slate-200">
                {ui.searchState || 'Search state'}
              </span>
            )}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 text-slate-400 hover:text-white rounded-md bg-slate-800 hover:bg-slate-700 text-xs"
              title="Toggle Sidebar"
            >
              {isSidebarOpen ? '▶' : '◀'}
            </button>
          </div>

          {isSidebarOpen && (
            <div className="flex-1 flex flex-col overflow-hidden p-3 gap-3">
              {/* Search Bar */}
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search state / राज्य / ರಾಜ್ಯ..."
                className="w-full px-3 py-2 text-xs bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />

              {/* State List Directory */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-1.5">
                {stateList.map((st) => (
                  <button
                    key={st.id}
                    onClick={() => handleStateClick(st.englishName)}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-xs transition border text-left ${
                      selectedState === st.englishName
                        ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-semibold'
                        : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: st.color }}
                      />
                      <span className="truncate">{st.displayName}</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-400">
                      {st.pct}%
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Selected State Detail Modal/Drawer */}
        {selectedData && (
          <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-[420px] max-h-[80%] bg-slate-900/95 border border-indigo-500/40 rounded-xl p-4 shadow-2xl backdrop-blur overflow-y-auto text-xs space-y-3 animate-fade-in" style={{ zIndex: 10 }}>
            <div className="flex items-start justify-between border-b border-slate-800 pb-2">
              <div>
                <h3 className="text-base font-bold text-indigo-300">
                  {selectedData.name}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {ui.disabilityPop}: <span className="font-semibold text-white">{selectedData.disabilityCount}</span> ({selectedData.disabilityPercent}%)
                </p>
              </div>
              <button
                onClick={() => setSelectedState(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            {/* Top Disabilities */}
            <div>
              <span className="font-semibold text-slate-300">{ui.topDisabilities}:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {selectedData.topDisabilities?.map((d, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 text-[10px]"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Languages */}
            <div>
              <span className="font-semibold text-slate-300">{ui.languages || 'Languages'}:</span>
              <p className="text-slate-400 mt-0.5 text-[11px]">
                {selectedData.languages?.join(", ") || selectedData.topLanguages?.join(", ")}
              </p>
            </div>

            {/* Applicable Schemes */}
            <div>
              <span className="font-semibold text-slate-300">{ui.keySchemes}:</span>
              <div className="space-y-1.5 mt-1">
                {selectedData.applicableSchemes?.map((sid) => {
                  const scheme = SCHEMES[sid];
                  if (!scheme) return null;
                  return (
                    <div
                      key={sid}
                      className="p-2 rounded bg-slate-800/80 border border-slate-700/60"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-300 text-[11px]">
                          {scheme.name}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-slate-700 text-slate-300">
                          {scheme.type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {scheme.desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
