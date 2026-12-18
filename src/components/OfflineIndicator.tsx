import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-2 rounded-lg border border-yellow-400/40 bg-[#0d1520]/95 px-3 py-1.5 text-xs font-medium text-yellow-200 shadow-lg backdrop-blur-md whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
      <span>Modo sin conexión activo</span>
    </div>
  );
};
