import { useState, useEffect } from 'react';
import { getPatients, getDoctors, getAppointments, getBookings } from '../data/api';
import Topbar from '../components/Topbar';
import StatusBadge from '../components/StatusBadge';
import { Users, Stethoscope, CalendarDays, BookOpen, TrendingUp, Clock, Loader2 } from 'lucide-react';

function formatDate(dt) {
  return new Date(dt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function Dashboard({ addToast }) {
  const [data, setData] = useState({ patients: [], doctors: [], appointments: [], bookings: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getPatients(), getDoctors(), getAppointments(), getBookings()])
      .then(([patients, doctors, appointments, bookings]) => setData({ patients, doctors, appointments, bookings }))
      .catch(() => addToast('Failed to load dashboard data', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const { patients, doctors, appointments, bookings } = data;

  const stats = [
    { label: 'Total Patients',  value: patients.length,     icon: Users,        color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
    { label: 'Active Doctors',  value: doctors.length,      icon: Stethoscope,  color: 'text-teal-400',   bg: 'bg-teal-400/10'   },
    { label: 'Appointments',    value: appointments.length, icon: CalendarDays, color: 'text-violet-400', bg: 'bg-violet-400/10' },
    { label: 'Total Bookings',  value: bookings.length,     icon: BookOpen,     color: 'text-rose-400',   bg: 'bg-rose-400/10'   },
  ];

  const recentBookings = bookings.slice(-5).reverse().map(b => {
    const appt = appointments.find(a => a.id === b.Appointment);
    const doc  = doctors.find(d => d.id === appt?.doctor);
    const pat  = patients.find(p => p.id === b.patient);
    return { ...b, appt, doc, pat };
  });

  const upcomingAppts = appointments
    .filter(a => a.status === 'Available' || a.status === 'Booked')
    .slice(0, 5)
    .map(a => ({ ...a, doc: doctors.find(d => d.id === a.doctor) }));

  if (loading) {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
        <Topbar title="Dashboard" subtitle="Loading…" />
        <div className="flex items-center justify-center flex-1">
          <Loader2 size={32} className="animate-spin text-indigo-400" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      <Topbar title="Dashboard" subtitle="Welcome back — here's what's happening today" />
      <div className="p-6 space-y-6 flex-1">
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="glass rounded-2xl p-5 flex flex-col gap-3 animate-[fadeUp_0.4s_ease_forwards]" style={{ animationDelay: `${i * 0.08}s`, opacity: 0 }}>
                <div className="flex items-center justify-between">
                  <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                    <Icon size={17} className={s.color} />
                  </div>
                  <TrendingUp size={13} className="text-slate-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-white">{s.value}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h2 className="text-sm font-semibold text-white">Recent Bookings</h2>
              <a href="/bookings" className="text-xs text-indigo-400 hover:text-indigo-300">View all</a>
            </div>
            <div className="divide-y divide-white/5">
              {recentBookings.length === 0 && <p className="text-center text-slate-600 text-xs py-8">No bookings yet</p>}
              {recentBookings.map(b => (
                <div key={b.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-600/30 flex items-center justify-center text-xs font-semibold text-indigo-300">
                    {b.pat?.name?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{b.pat?.name || 'Unknown'}</p>
                    <p className="text-xs text-slate-500">{b.doc?.name} · {b.doc?.field_expertise}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={b.appt?.status} />
                    <p className="text-[10px] text-slate-600 mt-1">{formatDate(b.date_of_booking)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h2 className="text-sm font-semibold text-white">Upcoming Appointments</h2>
              <a href="/appointments" className="text-xs text-indigo-400 hover:text-indigo-300">View all</a>
            </div>
            <div className="divide-y divide-white/5">
              {upcomingAppts.length === 0 && <p className="text-center text-slate-600 text-xs py-8">No upcoming appointments</p>}
              {upcomingAppts.map(a => (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-8 h-8 rounded-full bg-teal-600/20 flex items-center justify-center">
                    <Clock size={14} className="text-teal-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{a.doc?.name}</p>
                    <p className="text-xs text-slate-500">{a.doc?.field_expertise} · Office {a.doc?.office_number}</p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={a.status} />
                    <p className="text-[10px] text-slate-600 mt-1">{formatDate(a.date_time_start)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {doctors.length > 0 && (
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/10">
              <h2 className="text-sm font-semibold text-white">Medical Team</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-px bg-white/5">
              {doctors.map(d => (
                <div key={d.id} className="bg-slate-950 p-4 hover:bg-white/5 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 flex items-center justify-center text-sm font-bold text-white mb-3">
                    {d.name.split(' ')[1]?.[0] || 'D'}
                  </div>
                  <p className="text-xs font-semibold text-white leading-snug">{d.name}</p>
                  <p className="text-[10px] text-teal-400 mt-1">{d.field_expertise}</p>
                  <p className="text-[10px] text-slate-600 mt-0.5">Office {d.office_number}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}