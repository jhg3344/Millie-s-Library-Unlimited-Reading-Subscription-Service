import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Bus,
  Camera,
  Car,
  Clock,
  ExternalLink,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  Satellite,
  Star,
} from 'lucide-react';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string) || '';
const SHARED_MAPS_URL = 'https://maps.app.goo.gl/Kk35vASN8Ts4V6GGA';
const TARGET_PLACE_QUERY = '(주)케이티밀리의서재';

interface ResolvedPhoto {
  url: string;
  attributions: string[];
}

interface ResolvedPlaceInfo {
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  viewport: google.maps.LatLngBounds | null;
  googleMapsURI: string;
  rating: number | null;
  userRatingCount: number | null;
  weekdayDescriptions: string[];
  photos: ResolvedPhoto[];
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  originLabel: string;
  mode: google.maps.TravelModeString;
}

const isQuotaError = (err: unknown): boolean => {
  const msg =
    err instanceof Error
      ? err.message
      : typeof err === 'object' && err !== null
      ? JSON.stringify(err)
      : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('429')
  );
};

const formatRouteDuration = (ms: number): string => {
  const totalMinutes = Math.max(1, Math.round(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `약 ${mins}분`;
  if (mins === 0) return `약 ${hours}시간`;
  return `약 ${hours}시간 ${mins}분`;
};

const PRESET_ORIGINS = ['합정역', '홍대입구역', '서울역'];

const DirectionsMapInner: React.FC = () => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');
  const apiStatus = useApiLoadingStatus();

  const [markerRef, marker] = useAdvancedMarkerRef();
  const polylinesRef = useRef<google.maps.Polyline[]>([]);

  const [placeInfo, setPlaceInfo] = useState<ResolvedPlaceInfo | null>(null);
  const [placeLoading, setPlaceLoading] = useState(true);
  const [placeError, setPlaceError] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');

  const [originInput, setOriginInput] = useState('합정역');
  const [travelMode, setTravelMode] = useState<google.maps.TravelModeString>('TRANSIT');
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);

  // Monitor loading failures for quota handling
  useEffect(() => {
    if (apiStatus === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    }
  }, [apiStatus]);

  // Fetch target place dynamically via Places API (New) Place.searchByText
  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    const loadPlace = async () => {
      setPlaceLoading(true);
      setPlaceError(null);
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: TARGET_PLACE_QUERY,
          fields: [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'viewport',
            'photos',
            'rating',
            'userRatingCount',
            'regularOpeningHours',
            'googleMapsURI',
          ],
          language: 'ko',
          region: 'KR',
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        });

        if (cancelled) return;
        const matched = places?.[0];
        if (!matched || !matched.location) {
          setPlaceError('위치 정보를 불러오지 못했습니다.');
          setPlaceLoading(false);
          return;
        }

        const loc: google.maps.LatLngLiteral = {
          lat: matched.location.lat(),
          lng: matched.location.lng(),
        };

        const resolvedPhotos: ResolvedPhoto[] = (matched.photos ?? []).slice(0, 4).map((photo) => ({
          url: photo.getURI({ maxWidth: 900, maxHeight: 600 }),
          attributions: (photo.authorAttributions ?? [])
            .map((a) => a.displayName)
            .filter((name): name is string => Boolean(name)),
        }));

        setPlaceInfo({
          displayName: matched.displayName || TARGET_PLACE_QUERY,
          formattedAddress: matched.formattedAddress || '',
          location: loc,
          viewport: matched.viewport ?? null,
          googleMapsURI: matched.googleMapsURI || SHARED_MAPS_URL,
          rating: typeof matched.rating === 'number' ? matched.rating : null,
          userRatingCount:
            typeof matched.userRatingCount === 'number' ? matched.userRatingCount : null,
          weekdayDescriptions: matched.regularOpeningHours?.weekdayDescriptions ?? [],
          photos: resolvedPhotos,
        });
        setActivePhotoIndex(0);
      } catch (err) {
        if (cancelled) return;
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setPlaceError('장소 정보를 불러오는 중 오류가 발생했습니다.');
      } finally {
        if (!cancelled) setPlaceLoading(false);
      }
    };

    void loadPlace();
    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  // Center map on resolved place when initially loaded
  useEffect(() => {
    if (!map || !placeInfo) return;
    if (placeInfo.viewport) {
      map.fitBounds(placeInfo.viewport);
      const listener = google.maps.event.addListenerOnce(map, 'idle', () => {
        const z = map.getZoom();
        if (z && z > 17) map.setZoom(16);
      });
      return () => google.maps.event.removeListener(listener);
    }
    map.panTo(placeInfo.location);
    map.setZoom(16);
  }, [map, placeInfo]);

  const clearPolylines = useCallback(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearPolylines();
  }, [clearPolylines]);

  const handleComputeRoute = useCallback(
    async (
      originParam?: string | google.maps.LatLngLiteral,
      modeOverride?: google.maps.TravelModeString,
      customLabel?: string
    ) => {
      if (!routesLib || !map || !placeInfo) return;
      const originValue = originParam ?? originInput.trim();
      const activeMode = modeOverride ?? travelMode;
      if (!originValue) {
        setRouteError('출발지를 입력해 주세요.');
        return;
      }

      clearPolylines();
      setRouteLoading(true);
      setRouteError(null);

      try {
        const request: google.maps.routes.ComputeRoutesRequest = {
          origin: originValue,
          destination: placeInfo.location,
          travelMode: activeMode,
          language: 'ko',
          region: 'KR',
          fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
          internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
        };

        const { routes } = await routesLib.Route.computeRoutes(request);
        const primaryRoute = routes?.[0];

        if (!primaryRoute) {
          setRouteSummary(null);
          setRouteError('선택한 이동 수단의 경로를 찾을 수 없습니다. 아래 Google 지도 열기에서 확인해 보세요.');
          return;
        }

        const newPolylines = primaryRoute.createPolylines({
          polylineOptions: {
            strokeColor: activeMode === 'TRANSIT' ? '#FFE000' : activeMode === 'WALKING' ? '#34D399' : '#38BDF8',
            strokeWeight: 6,
            strokeOpacity: 0.95,
          },
        });
        newPolylines.forEach((polyline) => polyline.setMap(map));
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }

        setRouteSummary({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          originLabel:
            customLabel ?? (typeof originValue === 'string' ? originValue : '현재 위치'),
          mode: activeMode,
        });
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setRouteSummary(null);
        setRouteError('경로 안내를 계산할 수 없습니다. 출발지를 다시 확인하거나 Google 지도를 열어주세요.');
      } finally {
        setRouteLoading(false);
      }
    },
    [routesLib, map, placeInfo, originInput, travelMode, clearPolylines]
  );

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setRouteError('이 브라우저에서는 위치 정보를 지원하지 않습니다.');
      return;
    }
    setGeoLoading(true);
    setRouteError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setOriginInput('현재 내 위치');
        void handleComputeRoute(coords, travelMode, '현재 내 위치');
      },
      () => {
        setGeoLoading(false);
        setRouteError('위치 권한이 허용되지 않았습니다. 역 이름이나 주소를 직접 입력해 주세요.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleFocusPlace = () => {
    if (!map || !placeInfo) return;
    clearPolylines();
    setRouteSummary(null);
    map.panTo(placeInfo.location);
    map.setZoom(16);
    setInfoOpen(true);
  };

  if (apiStatus === APILoadingStatus.AUTH_FAILURE || apiStatus === APILoadingStatus.FAILED) {
    return <DirectionsMapFallback />;
  }

  const activePhoto = placeInfo?.photos[activePhotoIndex] ?? null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch text-left">
      {/* Left: Interactive Map & Photo View (7 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="relative rounded-3xl overflow-hidden border-2 border-slate-700 bg-slate-900 shadow-2xl">
          {/* Map Type Toggle Overlay */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-700 shadow-lg">
            <button
              type="button"
              onClick={() => setMapTypeId('roadmap')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                mapTypeId === 'roadmap'
                  ? 'bg-[#FFE000] text-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>일반 지도</span>
            </button>
            <button
              type="button"
              onClick={() => setMapTypeId('hybrid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                mapTypeId === 'hybrid'
                  ? 'bg-[#FFE000] text-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Satellite className="w-3.5 h-3.5" />
              <span>위성 사진</span>
            </button>
          </div>

          {/* Recenter Button */}
          {placeInfo && (
            <button
              type="button"
              onClick={handleFocusPlace}
              className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-xl bg-slate-950/90 hover:bg-[#FFE000] text-white hover:text-black border border-slate-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-lg"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>목적지 위치</span>
            </button>
          )}

          {/* Explicit CSS height required (CF2) */}
          <div className="w-full h-[380px] sm:h-[440px]">
            <GoogleMap
              defaultCenter={{ lat: 37.55, lng: 126.95 }}
              defaultZoom={12}
              mapId="DEMO_MAP_ID"
              mapTypeId={mapTypeId}
              gestureHandling="greedy"
              streetViewControl={true}
              mapTypeControl={false}
              fullscreenControl={true}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              {placeInfo && (
                <>
                  <AdvancedMarker
                    ref={markerRef}
                    position={placeInfo.location}
                    onClick={() => setInfoOpen(true)}
                    title={placeInfo.displayName}
                  >
                    <Pin
                      background="#FFE000"
                      borderColor="#000000"
                      glyphColor="#000000"
                      scale={1.25}
                    />
                  </AdvancedMarker>

                  {infoOpen && marker && (
                    <InfoWindow
                      anchor={marker}
                      maxWidth={260}
                      onCloseClick={() => setInfoOpen(false)}
                    >
                      <div className="text-slate-950 p-1">
                        <div className="font-black text-sm mb-1">{placeInfo.displayName}</div>
                        {placeInfo.formattedAddress && (
                          <div className="text-xs text-slate-600 leading-snug mb-2">
                            {placeInfo.formattedAddress}
                          </div>
                        )}
                        <a
                          href={placeInfo.googleMapsURI}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-bold text-slate-950 underline hover:text-amber-700"
                        >
                          <span>Google 지도에서 보기</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </InfoWindow>
                  )}
                </>
              )}
            </GoogleMap>
          </div>
        </div>

        {/* Place Photos Showcase from Google Maps Places API (New) */}
        {activePhoto && (
          <div className="rounded-2xl bg-slate-900/90 border border-slate-700 p-3.5 sm:p-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#FFE000]">
                <Camera className="w-4 h-4" />
                <span>Google 지도 현장 사진</span>
              </div>
              {activePhoto.attributions.length > 0 && (
                <span className="text-[11px] text-slate-400">
                  사진: {activePhoto.attributions[0]}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-8 h-44 sm:h-48 rounded-xl overflow-hidden bg-slate-800 border border-slate-700">
                <img
                  src={activePhoto.url}
                  alt={`${placeInfo?.displayName ?? '위치'} 지도 사진 ${activePhotoIndex + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              {placeInfo && placeInfo.photos.length > 1 && (
                <div className="sm:col-span-4 grid grid-cols-4 sm:grid-cols-2 gap-2">
                  {placeInfo.photos.map((photo, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`h-16 sm:h-[90px] rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        idx === activePhotoIndex
                          ? 'border-[#FFE000] scale-[1.02]'
                          : 'border-slate-700 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={photo.url}
                        alt={`장소 썸네일 ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Right: Place Info & Interactive Route Guidance (5 cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-slate-900/95 border-2 border-slate-700 p-6 sm:p-7 shadow-2xl">
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-black tracking-wider uppercase text-[#FFE000]">
              <MapPin className="w-4 h-4" />
              <span>DESTINATION</span>
            </span>
            {placeInfo?.rating !== null && placeInfo?.rating !== undefined && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-200">
                <Star className="w-3.5 h-3.5 text-[#FFE000] fill-[#FFE000]" />
                <span>{placeInfo.rating.toFixed(1)}</span>
                {placeInfo.userRatingCount !== null && (
                  <span className="text-slate-400">({placeInfo.userRatingCount})</span>
                )}
              </span>
            )}
          </div>

          {placeLoading ? (
            <div className="space-y-2.5 mb-6 animate-pulse">
              <div className="h-7 w-2/3 bg-slate-800 rounded-lg" />
              <div className="h-4 w-full bg-slate-800 rounded-lg" />
            </div>
          ) : placeError ? (
            <div className="mb-6 p-3.5 rounded-2xl bg-slate-800 border border-slate-700 text-xs text-slate-300">
              {placeError}
            </div>
          ) : (
            placeInfo && (
              <div className="mb-6">
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-1.5">
                  {placeInfo.displayName}
                </h3>
                {placeInfo.formattedAddress && (
                  <p className="text-sm font-medium text-slate-300 leading-relaxed">
                    {placeInfo.formattedAddress}
                  </p>
                )}
                {placeInfo.weekdayDescriptions.length > 0 && (
                  <div className="mt-3 flex items-start gap-2 text-xs text-slate-400">
                    <Clock className="w-3.5 h-3.5 mt-0.5 text-[#FFE000] shrink-0" />
                    <span>{placeInfo.weekdayDescriptions[0]}</span>
                  </div>
                )}
              </div>
            )
          )}

          {/* Route Finder Form */}
          <div className="pt-5 border-t border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-extrabold text-white flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#FFE000]" />
                <span>출발지별 오시는 길 안내</span>
              </span>
              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={geoLoading || !placeInfo}
                className="text-xs font-bold text-[#FFE000] hover:underline cursor-pointer disabled:opacity-50"
              >
                {geoLoading ? '위치 확인 중...' : '현재 위치 사용'}
              </button>
            </div>

            {/* Quick origin presets */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {PRESET_ORIGINS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setOriginInput(preset);
                    void handleComputeRoute(preset, travelMode, preset);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    originInput === preset
                      ? 'bg-[#FFE000] text-black border-[#FFE000]'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    void handleComputeRoute();
                  }
                }}
                placeholder="출발지 역명 또는 주소 입력"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FFE000]"
              />
              <button
                type="button"
                onClick={() => void handleComputeRoute()}
                disabled={routeLoading || !placeInfo}
                className="px-4 py-2.5 bg-[#FFE000] hover:bg-[#FFD000] text-black font-black text-xs sm:text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-50 shrink-0"
              >
                {routeLoading ? '계산 중...' : '길찾기'}
              </button>
            </div>

            {/* Travel Mode Switcher */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <button
                type="button"
                onClick={() => {
                  setTravelMode('TRANSIT');
                  if (originInput.trim()) void handleComputeRoute(originInput.trim(), 'TRANSIT');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  travelMode === 'TRANSIT'
                    ? 'bg-white text-black border-white'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Bus className="w-3.5 h-3.5" />
                <span>대중교통</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTravelMode('WALKING');
                  if (originInput.trim()) void handleComputeRoute(originInput.trim(), 'WALKING');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  travelMode === 'WALKING'
                    ? 'bg-white text-black border-white'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>도보</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTravelMode('DRIVING');
                  if (originInput.trim()) void handleComputeRoute(originInput.trim(), 'DRIVING');
                }}
                className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  travelMode === 'DRIVING'
                    ? 'bg-white text-black border-white'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>자동차</span>
              </button>
            </div>

            {/* Route Result */}
            {routeSummary && (
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-[#FFE000]/40 mb-4">
                <div className="text-xs font-bold text-[#FFE000] mb-1">
                  {routeSummary.originLabel} → {placeInfo?.displayName}
                </div>
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-black text-white tabular-nums">
                    {formatRouteDuration(routeSummary.durationMillis)}
                  </span>
                  <span className="text-xs font-bold text-slate-400 tabular-nums">
                    {(routeSummary.distanceMeters / 1000).toFixed(1)} km
                  </span>
                </div>
              </div>
            )}

            {routeError && (
              <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-xs font-medium text-amber-200 leading-relaxed mb-4">
                {routeError}
              </div>
            )}
          </div>
        </div>

        {/* Direct External Google Maps Link */}
        <a
          href={placeInfo?.googleMapsURI || SHARED_MAPS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 w-full py-3.5 px-5 bg-white hover:bg-[#FFE000] text-black font-black text-sm rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_#FFE000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#FFE000] transition-all flex items-center justify-center gap-2"
        >
          <span>Google 지도에서 크게 보기 / 길찾기</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

const DirectionsMapFallback: React.FC = () => {
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [originInput, setOriginInput] = useState('합정역');
  const [travelMode, setTravelMode] = useState<'transit' | 'walking' | 'driving'>('transit');
  const [embedSeed, setEmbedSeed] = useState(0);

  const mapTypeParam = mapTypeId === 'hybrid' ? 'k' : 'm';
  const embedSrc = `https://maps.google.com/maps?q=${encodeURIComponent(TARGET_PLACE_QUERY)}&t=${mapTypeParam}&z=16&ie=UTF8&iwloc=B&output=embed&hl=ko&_v=${embedSeed}`;

  const directionsHref = originInput.trim()
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originInput.trim())}&destination=${encodeURIComponent(TARGET_PLACE_QUERY)}&travelmode=${travelMode}`
    : SHARED_MAPS_URL;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch text-left">
      {/* Left: Embedded Interactive Google Map (7 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div className="relative rounded-3xl overflow-hidden border-2 border-slate-700 bg-slate-900 shadow-2xl">
          {/* Map Type Toggle Overlay */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1 p-1 rounded-xl bg-slate-950/90 border border-slate-700 shadow-lg">
            <button
              type="button"
              onClick={() => setMapTypeId('roadmap')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                mapTypeId === 'roadmap'
                  ? 'bg-[#FFE000] text-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>일반 지도</span>
            </button>
            <button
              type="button"
              onClick={() => setMapTypeId('hybrid')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                mapTypeId === 'hybrid'
                  ? 'bg-[#FFE000] text-black'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Satellite className="w-3.5 h-3.5" />
              <span>위성 사진</span>
            </button>
          </div>

          {/* Recenter Button */}
          <button
            type="button"
            onClick={() => setEmbedSeed((prev) => prev + 1)}
            className="absolute top-3 right-3 z-10 px-3 py-1.5 rounded-xl bg-slate-950/90 hover:bg-[#FFE000] text-white hover:text-black border border-slate-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-lg"
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>목적지 위치</span>
          </button>

          <div className="w-full h-[380px] sm:h-[440px]">
            <iframe
              title={TARGET_PLACE_QUERY}
              src={embedSrc}
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>

      {/* Right: Place Info & Direct Google Maps Route Link (5 cols) */}
      <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-slate-900/95 border-2 border-slate-700 p-6 sm:p-7 shadow-2xl">
        <div>
          <div className="flex items-center justify-between gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-black tracking-wider uppercase text-[#FFE000]">
              <MapPin className="w-4 h-4" />
              <span>DESTINATION</span>
            </span>
          </div>

          <div className="mb-6">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-1.5">
              {TARGET_PLACE_QUERY}
            </h3>
            <p className="text-sm font-medium text-slate-300 leading-relaxed">
              Google 지도에서 위치와 출발지별 맞춤 경로를 바로 확인해 보세요.
            </p>
          </div>

          <div className="pt-5 border-t border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-extrabold text-white flex items-center gap-2">
                <Navigation className="w-4 h-4 text-[#FFE000]" />
                <span>출발지별 오시는 길 안내</span>
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {PRESET_ORIGINS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setOriginInput(preset)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    originInput === preset
                      ? 'bg-[#FFE000] text-black border-[#FFE000]'
                      : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                placeholder="출발지 역명 또는 주소 입력"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FFE000]"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 mb-4">
              <button
                type="button"
                onClick={() => setTravelMode('transit')}
                className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  travelMode === 'transit'
                    ? 'bg-white text-black border-white'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Bus className="w-3.5 h-3.5" />
                <span>대중교통</span>
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('walking')}
                className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  travelMode === 'walking'
                    ? 'bg-white text-black border-white'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                <span>도보</span>
              </button>
              <button
                type="button"
                onClick={() => setTravelMode('driving')}
                className={`py-2 px-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  travelMode === 'driving'
                    ? 'bg-white text-black border-white'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                <span>자동차</span>
              </button>
            </div>
          </div>
        </div>

        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 w-full py-3.5 px-5 bg-white hover:bg-[#FFE000] text-black font-black text-sm rounded-2xl border-2 border-black shadow-[4px_4px_0px_0px_#FFE000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#FFE000] transition-all flex items-center justify-center gap-2"
        >
          <span>Google 지도에서 크게 보기 / 길찾기</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
};

export const DirectionsMapSection: React.FC = () => {
  if (!MAPS_API_KEY) {
    return <DirectionsMapFallback />;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      language="ko"
      region="KR"
      libraries={['places', 'routes', 'marker']}
    >
      <DirectionsMapInner />
    </APIProvider>
  );
};
