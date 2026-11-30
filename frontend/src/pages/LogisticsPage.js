import OrderTransport from '../components/common/OrderTransport';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  Truck, 
  MapPin, 
  Layers, 
  TrendingDown,
  Navigation
} from 'lucide-react';
import LiveGpsTracker from '../components/common/LiveGpsTracker';
import { toast } from 'sonner';

export default function LogisticsPage() {
  const { API, user } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [shipmentId, setShipmentId] = useState('');
  const shipment = shipments.find(order => order.id === shipmentId) || shipments[0];
  useEffect(() => {
    let active = true;
    setShipments([]);
    if (!user?.id) return;
    const refresh = async () => {
      try {
        const { data } = await axios.get(`${API}/orders/my-orders`);
        if (active) setShipments(data);
      } catch { /* Retry on the next refresh. */ }
    };
    refresh();
    const timer = setInterval(refresh, 10000);
    return () => { active = false; clearInterval(timer); };
  }, [API, user?.id]);
  const [bulkOrders, setBulkOrders] = useState([]);
  const [selectedBulk, setSelectedBulk] = useState(null);
  const [logistics, setLogistics] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchLogisticsData = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/bulk-orders`);
      setBulkOrders(res.data);
      if (res.data.length > 0) {
        const first = res.data[0];
        setSelectedBulk(first);
      }
    } catch (e) {
      toast.error('Failed to load shared logistics routes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogisticsData();
  }, []);

  useEffect(() => {
    if (!selectedBulk) return;
    let active = true;
    setLogistics(null);
    const refresh = async () => {
      try {
        const res = await axios.get(`${API}/bulk-orders/${selectedBulk.id}`, {params: {include_audio: false}});
        if (active) setLogistics(res.data.logistics_route);
      } catch { /* Retry on the next refresh. */ }
    };
    refresh();
    const timer = setInterval(refresh, 6000);
    return () => { active = false; clearInterval(timer); };
  }, [selectedBulk, API]);

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 lg:px-8 text-[#1A2E26]">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-[#134E3A] to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="max-w-3xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 bg-amber-400/20 text-amber-300 text-xs px-3 py-1 rounded-full font-bold border border-amber-400/30">
              <Truck className="w-3.5 h-3.5" />
              <span>Smart Shared Logistics & Consolidation</span>
            </div>
            <h1 data-testid="logistics-heading" className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Shared Farm-to-Buyer Freight Optimizer
            </h1>
            <p className="text-xs sm:text-sm text-emerald-200/90 leading-relaxed">
              When multiple farmers collectively fulfill a 5,000kg to 10,000kg bulk requirement, KisanConnect AI consolidates pickups along the National Highway (NH66) corridor into a single heavy vehicle, cutting freight overheads by 35%.
            </p>
          </div>
        </div>

        {shipment && <section className="rounded-2xl bg-white p-4">
          <label className="block font-semibold">My shipments
            <select className="ml-2 rounded border p-1" value={shipment.id} onChange={e => setShipmentId(e.target.value)}>
              {shipments.map(order => <option key={order.id} value={order.id}>#{order.order_number}</option>)}
            </select>
          </label>
          <OrderTransport order={shipment} />
        </section>}

        {/* Live GPS Telemetrics Tracker Component for Logistics Hub */}
        {selectedBulk && <LiveGpsTracker key={selectedBulk.id} 
          targetId={selectedBulk?.order_number || "B1024"}
          orderTitle={`Real-time NH66 Corridor GPS: Order #${selectedBulk?.order_number || 'B1024'} (${selectedBulk?.crop_name || 'Produce'} to ${selectedBulk?.delivery_location || 'Manipal'})`}
        />}

        {/* Bulk Selector Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs font-bold text-slate-500 whitespace-nowrap">Select Bulk Route:</span>
          {bulkOrders.map((bo) => (
            <button
              key={bo.id}
              data-testid={`select-logistics-${bo.order_number || bo.id}`}
              onClick={() => setSelectedBulk(bo)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${selectedBulk?.id === bo.id ? 'bg-[#134E3A] text-white shadow' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'}`}
            >
              Order #{bo.order_number} ({bo.crop_name} - {bo.delivery_location})
            </button>
          ))}
        </div>

        {logistics && (
          <div className="space-y-6">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Consolidated Vehicle</span>
                <div className="font-extrabold text-sm sm:text-base text-slate-900 leading-tight">
                  {logistics.vehicle_type}
                </div>
                <span className="text-[10px] text-slate-500 block">KA-20 Cold-Chain Fleet</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Payload Progress</span>
                <div className="text-xl sm:text-2xl font-extrabold text-[#134E3A] font-mono">
                  {logistics.current_payload_kg?.toLocaleString()} <span className="text-xs font-normal text-slate-500">/ 10,000 kg</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-bold block">
                  {Math.round((logistics.current_payload_kg / 10000) * 100)}% capacity utilized
                </span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-slate-400">Route Optimization</span>
                <div className="text-xl sm:text-2xl font-extrabold text-emerald-700 font-mono">
                  {logistics.total_optimized_distance_km} km
                </div>
                <span className="text-[10px] text-slate-400 line-through block">
                  Unoptimized: {logistics.total_unoptimized_distance_km} km
                </span>
              </div>

              <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-200 shadow-sm space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-800">Shared Savings</span>
                <div data-testid="logistics-savings-amount" className="text-2xl font-extrabold text-[#134E3A] font-mono">
                  ₹{logistics.savings_amount}
                </div>
                <span className="text-[10px] text-emerald-700 font-bold block flex items-center gap-1">
                  <TrendingDown className="w-3.5 h-3.5" /> 35% Freight Reduction
                </span>
              </div>
            </div>

            {/* Step-by-Step Visual Interactive Node Cards */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 lg:p-8 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900 flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-emerald-700" />
                    <span>Multi-Node Pickup Route & Transit Sequence</span>
                  </h3>
                  <p className="text-xs text-slate-500">
                    Calculated for optimal driving order along Coastal Karnataka NH66 corridor
                  </p>
                </div>
                <span className="text-xs bg-emerald-100 text-emerald-900 font-bold px-3 py-1 rounded-full">
                  Status: {logistics.overall_status}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                {logistics.stops?.map((stop, i) => (
                  <div
                    key={i}
                    data-testid={`logistics-stop-node-${i}`}
                    className={`p-5 rounded-3xl border-2 shadow-sm space-y-3 relative ${stop.status === 'DESTINATION' ? 'border-amber-500 bg-amber-50/30' : 'border-emerald-600 bg-white'}`}
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className={`w-7 h-7 rounded-full font-bold flex items-center justify-center text-xs ${stop.status === 'DESTINATION' ? 'bg-amber-500 text-slate-950' : 'bg-emerald-700 text-white'}`}>
                        {stop.sequence}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${stop.status === 'DESTINATION' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        {stop.status}
                      </span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">{stop.location_name}</h4>
                      <div className="text-xs text-slate-600 mt-0.5">{stop.farmer_name}</div>
                    </div>

                    <div className={`p-2.5 rounded-xl font-mono text-xs font-bold ${stop.status === 'DESTINATION' ? 'bg-amber-100/70 text-amber-950' : 'bg-emerald-50 text-emerald-900'}`}>
                      {stop.status === 'DESTINATION' ? 'Final Receiving Gate' : `Pickup: ${stop.pickup_qty} kg`}
                    </div>

                    {stop.distance_to_next_km > 0 && (
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 pt-1 border-t border-slate-100">
                        <span>Transit to next stop:</span>
                        <b className="text-slate-800">{stop.distance_to_next_km} km</b>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
