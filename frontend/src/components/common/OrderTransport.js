import React from 'react';

const descriptions = {
  ORDER_PLACED: 'Awaiting farmer confirmation',
  FARMER_CONFIRMED: 'Preparing for pickup',
  PICKUP_SCHEDULED: 'Pickup scheduled',
  IN_TRANSIT: 'Shipment on the way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Shipment cancelled'
};

export default function OrderTransport({ order }) {
  const latest = order.timeline?.at(-1);
  return <section aria-live="polite" className="mt-2 rounded-lg border bg-white p-3 text-sm text-slate-800">
    <b>Transport for #{order.order_number}</b>
    <p>{descriptions[order.status] || order.status}</p>
    <p>Destination: {order.delivery_address || order.consumer_location}</p>
    {latest?.time && <p>Last update: {new Date(latest.time).toLocaleString()}</p>}
  </section>;
}
