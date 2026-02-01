
import React from 'react';
import { Alert } from '../types';
import { AlertTriangleIcon, CheckCircleIcon, InfoIcon, ClockIcon } from 'lucide-react';

interface AlertsListProps {
  alerts: Alert[];
  onMarkAsRead: (id: string) => void;
}

const AlertsList: React.FC<AlertsListProps> = ({ alerts, onMarkAsRead }) => {
  return (
    <div className="max-h-[400px] overflow-y-auto">
      <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
        <h4 className="font-bold text-slate-800">Notifications</h4>
        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Recent Alerts</span>
      </div>
      {alerts.length > 0 ? (
        <div className="divide-y divide-slate-50">
          {alerts.map(alert => (
            <div 
              key={alert.id} 
              className={`p-4 hover:bg-slate-50 transition-colors flex gap-4 ${!alert.read ? 'bg-indigo-50/30' : ''}`}
              onClick={() => onMarkAsRead(alert.id)}
            >
              <div className="mt-1">
                {alert.type === 'error' && <AlertTriangleIcon size={18} className="text-rose-500" />}
                {alert.type === 'warning' && <AlertTriangleIcon size={18} className="text-amber-500" />}
                {alert.type === 'info' && <InfoIcon size={18} className="text-blue-500" />}
              </div>
              <div className="flex-1 space-y-1">
                <p className={`text-sm leading-tight ${!alert.read ? 'text-slate-900 font-semibold' : 'text-slate-600'}`}>
                  {alert.message}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-slate-400 font-medium">
                  <ClockIcon size={10} />
                  {new Date(alert.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-10 text-center">
          <CheckCircleIcon className="mx-auto text-emerald-400 mb-2" size={32} />
          <p className="text-slate-400 text-sm font-medium">All caught up! No alerts.</p>
        </div>
      )}
    </div>
  );
};

export default AlertsList;
