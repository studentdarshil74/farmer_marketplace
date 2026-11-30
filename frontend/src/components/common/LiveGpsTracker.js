import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Navigation, 
  MapPin, 
  Truck, 
  Play, 
  Pause, 
  CheckCircle2, 
  RefreshCw, 
  Compass, 
  Thermometer, 
  Gauge, 
  ShieldCheck,
  Phone,
  Layers,
  ArrowRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

export default function LiveGpsTracker({ targetId = "B1024", orderTitle = "Bulk Order #B1024 (Onion Manipal Dispatch)" }) {
  const { user, API } = useAuth();
  const [gpsData, setGpsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const isFarmer = user?.role === 'farmer';

  const fetchGpsStatus = async () => {
    try {
      const res = await axios.get(`${API}/logistics/live-gps/${targetId}`);
      setGpsData(res.data);
    } catch (e) {
      console.warn('GPS fetch note:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGpsStatus();
    const interval = setInterval(fetchGpsStatus, 6000);
    return () => clearInterval(interval);
  }, [targetId]);

  const handleFarmerControl = async (actionName) => {
    setActionLoading(true);
    try {
      const res = await axios.post(`${API}/farmer/logistics/control-vehicle/${targetId}`, {
        action: actionName
      });
      toast.success(res.data.message);
      fetchGpsStatus();
    } catch (err) {
      toast.error('Failed to update vehicle status');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !gpsData) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 text-xs text-slate-500 animate-pulse">
        Connecting to vehicle telematics & satellite GPS coordinates...
      </div>
    );
  }

  const waypoints = gpsData.waypoints || [];
  const currentIdx = gpsData.current_waypoint_index || 0;

  return (
    <div 
      data-testid="live-gps-tracker-card"
      className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 space-y-6 shadow-sm"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-900 text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping"></span>
            <span>LIVE NH66 TELEMETRICS ACTIVE</span>
          </div>
          <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
            <Truck className="w-5 h-5 text-emerald-700" />
            <span>Live Transport GPS Tracker & Route Waypoints</span>
          </h3>
          <p className="text-xs text-slate-500">{orderTitle}</p>
        </div>

        {/* Telematics Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-mono">
            <span className="text-slate-400 block text-[9px] uppercase font-bold">Vehicle</span>
            <b className="text-slate-900">{gpsData.vehicle_id}</b>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-xs font-mono">
            <span className="text-emerald-700 block text-[9px] uppercase font-bold">Speed</span>
            <b className="text-emerald-900">{gpsData.speed_kmh} km/h</b>
          </div>
          <div className="bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-xl text-xs font-mono">
            <span className="text-blue-700 block text-[9px] uppercase font-bold">Cold Temp</span>
            <b className="text-blue-950">{gpsData.temperature_celsius}°C</b>
          </div>
        </div>
      </div>

      {/* Driver Contact & Current Position */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Real-Time Location</span>
          <div className="font-extrabold text-sm text-[#134E3A] flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-amber-500 flex-shrink-0" />
            <span>{gpsData.current_location_name}</span>
          </div>
          <div className="text-slate-500 text-[11px]">
            Coordinates: {gpsData.current_lat}° N, {gpsData.current_lng}° E • Stage: <b>{gpsData.stage}</b>
          </div>
        </div>

        <div className="flex items-center gap-4 border-t md:border-t-0 md:border-l border-slate-200 pt-3 md:pt-0 md:pl-4">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Assigned Logistics Driver</span>
            <div className="font-bold text-slate-900">{gpsData.driver_name}</div>
            <div className="text-emerald-700 text-[11px] font-mono flex items-center gap-1">
              <Phone className="w-3 h-3" /> {gpsData.driver_phone}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Est. Arrival (ETA)</span>
            <div className="font-extrabold text-base text-amber-800 font-mono">
              ~{gpsData.eta_minutes} mins
            </div>
          </div>
        </div>
      </div>

      {/* FARMER VEHICLE CONTROL PANEL (Farmer Exclusive) */}
      {isFarmer && (
        <div 
          data-testid="farmer-transport-control-panel"
          className="p-4 bg-emerald-950 text-white rounded-2xl border-2 border-emerald-500 space-y-3 shadow-md"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
                🎮
              </span>
              <div>
                <h4 className="font-extrabold text-xs text-white">
                  Farmer Vehicle Transport Control
                </h4>
                <p className="text-[10px] text-emerald-200">
                  Control dispatch states, pause for weighbridge inspection, or signal delivery
                </p>
              </div>
            </div>
            <span className="text-[10px] font-mono bg-emerald-800 text-emerald-300 px-2 py-0.5 rounded font-bold">
              Farmer Action Privileges
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <button
              type="button"
              data-testid="vehicle-action-start"
              disabled={actionLoading}
              onClick={() => handleFarmerControl('start_trip')}
              className="py-2 px-3 bg-emerald-700 hover:bg-emerald-600 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
            >
              <Play className="w-3.5 h-3.5 text-amber-300" />
              <span>Resume Highway</span>
            </button>

            <button
              type="button"
              data-testid="vehicle-action-pause"
              disabled={actionLoading}
              onClick={() => handleFarmerControl('pause_at_yard')}
              className="py-2 px-3 bg-amber-600 hover:bg-amber-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
            >
              <Pause className="w-3.5 h-3.5 text-white" />
              <span>Pause at Yard</span>
            </button>

            <button
              type="button"
              data-testid="vehicle-action-refresh"
              onClick={fetchGpsStatus}
              className="py-2 px-3 bg-emerald-900/80 hover:bg-emerald-800 border border-emerald-700 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-300" />
              <span>Sync GPS Ping</span>
            </button>

            <button
              type="button"
              data-testid="vehicle-action-complete"
              disabled={actionLoading}
              onClick={() => handleFarmerControl('complete_delivery')}
              className="py-2 px-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              <span>Mark Arrived</span>
            </button>
          </div>
        </div>
      )}

      {/* Point-by-Point Real-Time Route Progression */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs font-bold text-slate-700">
          <span>Point-by-Point Progress Report along NH66 Corridor</span>
          <span className="font-mono text-emerald-800">{gpsData.progress_pct}% Completed</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
          <div 
            className="bg-emerald-600 h-full transition-all duration-700"
            style={{ width: `${gpsData.progress_pct}%` }}
          />
        </div>

        {/* Waypoints Sequence List */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 pt-2">
          {waypoints.map((wp, i) => {
            const isPassed = i <= currentIdx;
            const isCurrent = i === currentIdx;
            return (
              <div 
                key={i}
                data-testid={`gps-waypoint-${i}`}
                className={`p-3 rounded-2xl border text-xs space-y-1 transition ${
                  isCurrent 
                    ? 'border-emerald-600 bg-emerald-50 shadow-md ring-2 ring-emerald-500/30' 
                    : isPassed 
                    ? 'border-emerald-200 bg-white text-slate-800' 
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                }`}
              >
                <div className="flex justify-between items-center text-[10px]">
                  <span className={`w-5 h-5 rounded-full font-bold flex items-center justify-center ${isPassed ? 'bg-emerald-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {i + 1}
                  </span>
                  {isCurrent && (
                    <span className="bg-amber-400 text-slate-950 font-bold px-1.5 py-0.2 rounded text-[9px] uppercase">
                      Current
                    </span>
                  )}
                </div>
                <div className={`font-bold text-[11px] leading-tight ${isCurrent ? 'text-emerald-950 font-extrabold' : ''}`}>
                  {wp.name}
                </div>
                <div className="text-[10px] text-slate-500 font-mono">
                  {wp.speed_kmh > 0 ? `${wp.speed_kmh} km/h` : 'Yard Terminal'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
