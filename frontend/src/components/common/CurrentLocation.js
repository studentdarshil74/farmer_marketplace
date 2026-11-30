import React, { useState } from 'react';
import { toast } from 'sonner';

export default function CurrentLocation({ onSelect }) {
  const [busy, setBusy] = useState(false);
  const locate = () => {
    if (!navigator.geolocation) {
      toast.error('Location requires browser support and HTTPS or localhost. You can enter it manually.');
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setBusy(false);
      onSelect([coords.latitude, coords.longitude].map(n => n.toFixed(5)).join(', '));
    }, error => {
      setBusy(false);
      toast.error(error.code === 1 ? 'Allow location access in your browser or enter it manually.' : 'Could not detect your location. Try again or enter it manually.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };
  return <button type="button" disabled={busy} onClick={locate} className="my-1 block rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800">{busy ? 'Finding location…' : 'Use current location'}</button>;
}
