import { useState, useEffect } from 'react';
import { getAppointments, createAppointment, updateAppointment, deleteAppointment, getDoctors } from '../data/api';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import { Plus, CalendarDays, Clock, Pencil, Trash2, Loader2 } from 'lucide-react';

const STATUSES = ['All', 'Available', 'Booked', 'Completed', 'Cancelled'];
const STATUS_OPTIONS = ['Available', 'Booked', 'Completed', 'Cancelled'];

function fmt(dt) { return new Date(dt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' }); }
function fmtTime(dt) { return new Date(dt).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }); }
function toInputDT(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function AppointmentForm({ initial, doctors, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    doctor: initial?.doctor ?? '',
    date_time_start: toInputDT(initial?.date_time_start),
    date_time_end: toInputDT(initial?.date_time_end),
    status: initial?.status ?? 'Available',
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ doctor: parseInt(form.doctor), date_time_start: new Date(form.date_time_start).toISOString(), date_time_end: new Date(form.date_time_end).toISOString(), status: form.status }); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Doctor</label>
          <select required value={form.doctor} onChange={e => set('doctor', e.target.value)}
            className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition-all">
            <option value="">Select doctor</option>
            {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.field_expertise}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Start Date & Time</label>
          <input required type="datetime-local" value={form.date_time_start} onChange={e => set('date_time_start', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition-all [color-scheme:dark]" />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">End Date & Time</label>
          <input required type="datetime-local" value={form.date_time_end} onChange={e => set('date_time_end', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition-all [color-scheme:dark]" />
        </div>
        <div className="col-span-2">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Status</label>
          <div className="flex gap-2 flex-wrap">
            {STATUS_OPTIONS.map(s => (
              <button key={s} type="button" onClick={() => set('status', s)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${form.status === s ? 'bg-indigo-600 text-white' : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-medium transition-colors">Cancel</button>
        <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <Loader2 size={14} className="animate-spin" />}
          {initial ? 'Save Changes' : 'Create Appointment'}
        </button>
      </div>
    </form>
  );
}

export default function Appointments({ addToast }) {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { setLoading(true); const [a, d] = await Promise.all([getAppointments(), getDoctors()]); setAppointments(a); setDoctors(d); }
    catch { addToast('Failed to load appointments', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (form) => {
    try { setSaving(true); await createAppointment(form); await load(); setModal(null); addToast('Appointment created'); }
    catch { addToast('Failed to create appointment', 'error'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    try { setSaving(true); await updateAppointment(selected.id, form); await load(); setModal(null); addToast('Appointment updated'); }
    catch { addToast('Failed to update', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { setSaving(true); await deleteAppointment(selected.id); await load(); setModal(null); addToast('Appointment deleted'); }
    catch { addToast('Failed to delete', 'error'); }
    finally { setSaving(false); }
  };

  const filtered = appointments
    .filter(a => filter === 'All' || a.status === filter)
    .map(a => ({ ...a, doc: doctors.find(d => d.id === a.doctor) }));

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      <Topbar title="Appointments" subtitle={`${appointments.length} total appointments`} />
      <div className="p-6 space-y-5 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 ${filter === s ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'}`}>
              {s}
            </button>
          ))}
          <button onClick={() => { setSelected(null); setModal('add'); }} className="ml-auto btn-primary">
            <Plus size={14} /> New Appointment
          </button>
        </div>
        <div className="glass rounded-2xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-16"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    {['Doctor', 'Date', 'Time Slot', 'Status', ''].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">{h}</th>
                    ))}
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
                          <div><p className="text-sm font-medium text-white">{a.doc?.name}</p><p className="text-xs text-slate-500">{a.doc?.field_expertise}</p></div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5"><div className="flex items-center gap-1.5 text-slate-300"><CalendarDays size={13} className="text-slate-500" /><span>{fmt(a.date_time_start)}</span></div></td>
                      <td className="px-5 py-3.5"><div className="flex items-center gap-1.5 text-slate-300"><Clock size={13} className="text-slate-500" /><span>{fmtTime(a.date_time_start)} – {fmtTime(a.date_time_end)}</span></div></td>
                      <td className="px-5 py-3.5"><StatusBadge status={a.status} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => { setSelected(a); setModal('edit'); }} className="w-7 h-7 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 flex items-center justify-center text-indigo-400"><Pencil size={12} /></button>
                          <button onClick={() => { setSelected(a); setModal('delete'); }} className="w-7 h-7 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400"><Trash2 size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && <div className="text-center py-12"><CalendarDays size={28} className="text-slate-700 mx-auto mb-3" /><p className="text-slate-500 text-sm">No appointments found</p></div>}
            </div>
          )}
        </div>
      </div>
      {modal === 'add' && <Modal title="New Appointment" onClose={() => setModal(null)} size="md"><AppointmentForm doctors={doctors} onSave={handleAdd} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'edit' && selected && <Modal title="Edit Appointment" onClose={() => setModal(null)} size="md"><AppointmentForm initial={selected} doctors={doctors} onSave={handleEdit} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'delete' && selected && <ConfirmDialog title="Delete Appointment" message="Delete this appointment? Any linked bookings will also be removed." onConfirm={handleDelete} onClose={() => setModal(null)} loading={saving} />}
    </div>
  );
}