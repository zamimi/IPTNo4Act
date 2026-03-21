import { useState } from 'react';
import { appointments, doctors } from '../data/mockData';
import Topbar from '../components/Topbar';
import StatusBadge from '../components/StatusBadge';
import { Plus, CalendarDays, Clock, ChevronRight } from 'lucide-react';

const STATUSES = ['All', 'Available', 'Booked', 'Completed', 'Cancelled'];

function fmt(dt) {
  return new Date(dt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtTime(dt) {
  return new Date(dt).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
}

export default function Appointments() {
  const [filter, setFilter] = useState('All');

  const filtered = appointments
    .filter(a => filter === 'All' || a.status === filter)
    .map(a => ({ ...a, doc: doctors.find(d => d.id === a.doctor) }));

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      <Topbar title="Appointments" subtitle={`${appointments.length} total appointments`} />
      <div className="p-6 space-y-5 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${
                filter === s
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {s}
            </button>
          ))}
          <button className="ml-auto btn-primary"><Plus size={14} /> New Appointment</button>
        </div>

        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Doctor</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Time Slot</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(a => (
                  <tr key={a.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 flex items-center justify-center text-xs font-bold text-white">
                          {a.doc?.name.split(' ')[1]?.[0] || 'D'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{a.doc?.name}</p>
                          <p className="text-xs text-slate-500">{a.doc?.fieldexpertise}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CalendarDays size={13} className="text-slate-500" />
                        <span className="text-sm">{fmt(a.datetimestart)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <Clock size={13} className="text-slate-500" />
                        <span className="text-sm">{fmtTime(a.datetimestart)} – {fmtTime(a.datetimeend)}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={a.status} /></td>
                    <td className="px-5 py-3.5">
                      <button className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-white transition-all">
                        <ChevronRight size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12">
              <CalendarDays size={28} className="text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No appointments found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}