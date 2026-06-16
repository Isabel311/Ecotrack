/**
 * Vehicle Page
 * Automatically tracks transport activity via browser GPS and stores completed sessions.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import SectionHeader from '../components/common/SectionHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import InsightBox from '../components/common/InsightBox';
import LineChartBox from '../components/charts/LineChartBox';
import { startTrack, stopTrack } from '../services/api.js';
import { distanceKm, computeSegmentSpeed, inferTransportMode, computeEmissions } from '../utils/gps.js';

const TRACK_STORAGE_KEY = 'ecotrack_active_track';

const yesterdayTrip = {
  date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  transportType: 'car',
  distance: 14.8,
  carbonEmission: 2.96,
  deviceUsageHours: 4.2,
};

const todayTrip = {
  date: new Date().toISOString().slice(0, 10),
  transportType: 'car',
  distance: 10.4,
  carbonEmission: 2.08,
  deviceUsageHours: 3.8,
};

const sampleTodayPoints = [
  {
    lat: 40.7128,
    lng: -74.0060,
    accuracy: 12,
    timestamp: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    speed: 18.5,
  },
  {
    lat: 40.7160,
    lng: -74.0050,
    accuracy: 10,
    timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    speed: 21.2,
  },
  {
    lat: 40.7200,
    lng: -74.0030,
    accuracy: 11,
    timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
    speed: 24.8,
  },
  {
    lat: 40.7240,
    lng: -74.0000,
    accuracy: 9,
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    speed: 26.1,
  },
  {
    lat: 40.7280,
    lng: -73.9960,
    accuracy: 13,
    timestamp: new Date(Date.now() - 6 * 60 * 1000).toISOString(),
    speed: 24.0,
  },
  {
    lat: 40.7310,
    lng: -73.9930,
    accuracy: 10,
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    speed: 23.5,
  },
];

const formatDistance = (value) => `${value.toFixed(2)} km`;
const formatSpeed = (value) => `${value.toFixed(1)} km/h`;
const formatDuration = (ms) => {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${seconds}s`;
};

export default function Vehicle() {
  const [tracking, setTracking] = useState(false);
  const [trackId, setTrackId] = useState(null);
  const [points, setPoints] = useState([]);
  const [liveAccuracy, setLiveAccuracy] = useState(null);
  const [statusMessage, setStatusMessage] = useState('Ready to start tracking your route.');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [stoppedTrack, setStoppedTrack] = useState(null);
  const [authorizationDenied, setAuthorizationDenied] = useState(false);
  const watchId = useRef(null);
  const sessionStart = useRef(null);

  const isDemoRoute = !points.length && !tracking;
  const displayPoints = isDemoRoute ? sampleTodayPoints : points;

  const speeds = useMemo(() => {
    const list = [];
    for (let i = 1; i < displayPoints.length; i += 1) {
      const previous = displayPoints[i - 1];
      const current = displayPoints[i];
      const segmentDistance = distanceKm(previous, current);
      const segmentDuration = new Date(current.timestamp) - new Date(previous.timestamp);
      const speed = computeSegmentSpeed(segmentDistance, segmentDuration);
      if (speed) list.push(speed);
    }
    return list;
  }, [displayPoints]);

  const distance = useMemo(() => displayPoints.reduce((sum, point, index) => {
    if (index === 0) return 0;
    return sum + distanceKm(displayPoints[index - 1], point);
  }, 0), [displayPoints]);

  const averageSpeed = useMemo(() => {
    if (!speeds.length) return 0;
    return speeds.reduce((sum, value) => sum + value, 0) / speeds.length;
  }, [speeds]);

  const transportMode = useMemo(() => (speeds.length ? inferTransportMode(speeds) : 'unknown'), [speeds]);
  const emissions = useMemo(() => computeEmissions(distance, transportMode), [distance, transportMode]);

  useEffect(() => {
    const saved = localStorage.getItem(TRACK_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.trackId && Array.isArray(parsed.points)) {
          setTrackId(parsed.trackId);
          setPoints(parsed.points);
          setTracking(true);
          sessionStart.current = new Date(parsed.startTime);
          setStatusMessage('Resuming active GPS tracking session.');
          startWatch();
        }
      } catch {
        localStorage.removeItem(TRACK_STORAGE_KEY);
      }
    }

    return () => {
      if (watchId.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  const saveSession = (session) => {
    localStorage.setItem(TRACK_STORAGE_KEY, JSON.stringify(session));
  };

  const clearSession = () => {
    localStorage.removeItem(TRACK_STORAGE_KEY);
  };

  const startWatch = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not available in this browser.');
      return;
    }

    watchId.current = navigator.geolocation.watchPosition(
      (position) => {
        const point = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date(position.timestamp).toISOString(),
          speed: position.coords.speed != null ? parseFloat((position.coords.speed * 3.6).toFixed(1)) : null,
        };

        if (point.accuracy > 80) {
          setWarning('GPS accuracy is low. Move to an open area for better readings.');
        } else {
          setWarning('');
        }

        setLiveAccuracy(point.accuracy);
        setPoints((previous) => {
          const nextPoints = [...previous, point];
          saveSession({ trackId, points: nextPoints, startTime: sessionStart.current?.toISOString() });
          return nextPoints;
        });
      },
      (geoError) => {
        if (geoError.code === 1) {
          setAuthorizationDenied(true);
          setError('GPS permission denied. Please allow location access to track automatically.');
        } else {
          setError('Failed to read GPS position. Please try again.');
        }
      },
      {
        enableHighAccuracy: true,
        maximumAge: 1000,
        timeout: 15000,
      },
    );
  };

  const handleStartTracking = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setError('');
    setStatusMessage('Requesting location permission...');

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const firstPoint = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: new Date(position.timestamp).toISOString(),
            speed: position.coords.speed != null ? parseFloat((position.coords.speed * 3.6).toFixed(1)) : null,
          };

          const response = await startTrack(firstPoint);
          setTrackId(response.trackId);
          setPoints([firstPoint]);
          setTracking(true);
          sessionStart.current = new Date();
          saveSession({ trackId: response.trackId, points: [firstPoint], startTime: sessionStart.current.toISOString() });
          setStatusMessage('Tracking in progress. Keep the browser open for accurate route capture.');
          startWatch();
        } catch (err) {
          setError(err.message || 'Could not start GPS tracking session.');
          setStatusMessage('Unable to start tracking.');
        }
      },
      (geoError) => {
        if (geoError.code === 1) {
          setAuthorizationDenied(true);
          setError('Location permission denied. Please enable GPS access in your browser settings.');
        } else {
          setError('Unable to obtain your current location.');
        }
        setStatusMessage('Tracking was not started.');
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 15000 },
    );
  };

  const handleStopTracking = async () => {
    if (watchId.current != null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    if (!trackId) {
      setError('No active tracking session found.');
      return;
    }

    if (points.length < 2) {
      setError('Not enough GPS points were collected to complete a track.');
      return;
    }

    setError('');
    setStatusMessage('Finalizing route and saving your session...');

    try {
      const response = await stopTrack(trackId, points);
      setStoppedTrack(response.track);
      setTracking(false);
      setStatusMessage('Route saved successfully. Review your session summary below.');
      clearSession();
      setTrackId(null);
    } catch (err) {
      setError(err.message || 'Unable to stop tracking session.');
      setStatusMessage('Stop request failed.');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Auto Transport Tracking"
        description="Automatically collect route data using GPS and infer transport modes for emission estimation."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-slate-100">Live Tracking</h3>
              <p className="text-sm text-slate-400">GPS will capture your route automatically.</p>
            </div>
            <div className={`rounded-full px-3 py-1 text-xs font-semibold ${tracking ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700/70 text-slate-300'}`}>
              {tracking ? 'Recording' : 'Idle'}
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-slate-400 text-sm">{statusMessage}</p>
            </div>
            {error && <InsightBox message={error} type="warning" />}
            {warning && <InsightBox message={warning} type="warning" />}
            {authorizationDenied && (
              <div className="rounded-3xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-200">
                GPS access is required for automatic transport tracking.
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                <p className="text-slate-400 text-sm">Distance</p>
                <p className="mt-2 text-2xl font-semibold text-slate-100">{formatDistance(distance)}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                <p className="text-slate-400 text-sm">Speed</p>
                <p className="mt-2 text-2xl font-semibold text-slate-100">{formatSpeed(averageSpeed || 0)}</p>
              </div>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-slate-400 text-sm">Transport Mode</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100 capitalize">{transportMode}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-slate-400 text-sm">Estimated Emissions</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">{emissions.toFixed(2)} kg</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-slate-400 text-sm">GPS Accuracy</p>
              <p className="mt-2 text-2xl font-semibold text-slate-100">{liveAccuracy ? `${Math.round(liveAccuracy)} m` : '—'}</p>
            </div>
          </div>

          <Button onClick={tracking ? handleStopTracking : handleStartTracking} className="w-full py-4 text-sm font-semibold">
            {tracking ? 'Stop Tracking' : 'Start Tracking'}
          </Button>
        </Card>

        <Card className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-slate-100">Route Summary</h3>
              {isDemoRoute && (
                <p className="text-sm text-emerald-400">Demo route loaded for today — not actual GPS data.</p>
              )}
            </div>
            <span className="text-sm text-slate-400">{displayPoints.length} points</span>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                <p className="text-sm text-slate-400">Total route points</p>
                <p className="mt-2 text-xl font-semibold text-slate-100">{displayPoints.length}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                <p className="text-sm text-slate-400">Route duration</p>
                <p className="mt-2 text-xl font-semibold text-slate-100">{formatDuration(displayPoints.length > 1 ? (new Date(displayPoints[displayPoints.length - 1].timestamp) - new Date(displayPoints[0].timestamp)) : 0)}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                <p className="text-sm text-slate-400">Current mode</p>
                <p className="mt-2 text-xl font-semibold text-slate-100 capitalize">{transportMode}</p>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <LineChartBox
          data={displayPoints.map((point, index) => ({ name: `${index + 1}`, value: point.speed ?? 0 }))}
          title="Speed over track points"
        />
      </div>

      {!points.length && !tracking && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium text-slate-100">Yesterday's Demo Trip</h3>
              <p className="text-sm text-slate-400">Sample route data for visualization only.</p>
            </div>
            <span className="rounded-full bg-slate-700/80 px-3 py-1 text-xs font-semibold text-slate-300">
              {yesterdayTrip.date}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Mode</p>
              <p className="mt-2 text-xl font-semibold text-slate-100 capitalize">{yesterdayTrip.transportType}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Distance</p>
              <p className="mt-2 text-xl font-semibold text-slate-100">{formatDistance(yesterdayTrip.distance)}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Emission</p>
              <p className="mt-2 text-xl font-semibold text-slate-100">{yesterdayTrip.carbonEmission.toFixed(2)} kg</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Device Usage</p>
              <p className="mt-2 text-xl font-semibold text-slate-100">{yesterdayTrip.deviceUsageHours.toFixed(1)} hrs</p>
            </div>
          </div>
        </Card>
      )}

      {stoppedTrack && (
        <Card className="space-y-4">
          <h3 className="text-lg font-medium text-slate-100">Saved Route Summary</h3>
          <p className="text-slate-400">Your completed session was archived and can be reviewed in the history page.</p>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Distance</p>
              <p className="mt-2 text-xl font-semibold text-slate-100">{stoppedTrack.distance.toFixed(2)} km</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Transport Type</p>
              <p className="mt-2 text-xl font-semibold text-slate-100 capitalize">{stoppedTrack.transportType}</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Carbon Emitted</p>
              <p className="mt-2 text-xl font-semibold text-slate-100">{stoppedTrack.carbonEmission} kg</p>
            </div>
            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <p className="text-sm text-slate-400">Route start</p>
              <p className="mt-2 text-sm font-semibold text-slate-100">{new Date(stoppedTrack.startTime).toLocaleString()}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
