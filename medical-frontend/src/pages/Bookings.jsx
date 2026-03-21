import { useState, useEffect } from 'react';
import { getBookings, createBooking, updateBooking, deleteBooking, getPatients, getAppointments, getDoctors } from '../data/api';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';
import { Plus, BookOpen, CalendarDays, User, Stethoscope, Pencil, Trash2, Loader2 } from 'lucide-react';

function fmt(dt) { return new Date(dt).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
function fmtTime(dt) { return new Date(dt).toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' }); }

function BookingForm({ initial, patients, appointments, doctors, onSave, onClose, loading }) {
  const [form, setForm] = useState({ patient: initial?.patient ?? '', Appointment: initial?.Appointment ?? '' });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const availableAppts = appointments.filter(a => a.status === 'Available' || a.id === initial?.Appointment);
  const getDoc = (doctorId) => doctors.find(d => d.id === doctorId);

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ patient: parseInt(form.patient), Appointment: parseInt(form.Appointment) }); }} className="space-y-4">
      <div className="space-y-3">
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Patient</label>
          <select required value={form.patient} onChange={e => set('patient', e.target.value)}
            className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition-all">
            <option value="">Select patient</option>
            {patients.map(p => <option key={p.id} value={p.id}>{p.name} (Age {p.age})</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Appointment Slot</label>
          <select required value={form.Appointment} onChange={e => set('Appointment', e.target.value)}
            className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition-all">
            <option value="">Select appointment</option>
            {availableAppts.map(a => {
              const doc = getDoc(a.doctor);
              const date = new Date(a.date_time_start).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' });
              return <option key={a.id} value={a.id}>{doc?.name} — {date} at {fmtTime(a.date_time_start)}</option>;
            })}
          </select>
          <p className="text-[10px] text-slate-600 mt-1">Only Available slots are shown</p>
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-medium transition-colors">Cancel</button>
        <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <Loader2 size={14} className="animate-spin" />}
          {initial ? 'Save Changes' : 'Create Booking'}
        </button>
      </div>
    </form>
  );
}

export default function Bookings({ addToast }) {
  const [bookings, setBookings] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { setLoading(true); const [b, p, a, d] = await Promise.all([getBookings(), getPatients(), getAppointments(), getDoctors()]); setBookings(b); setPatients(p); setAppointments(a); setDoctors(d); }
    catch { addToast('Failed to load bookings', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const enrich = (b) => {
    const appt = appointments.find(a => a.id === b.Appointment);
    const doc  = doctors.find(d => d.id === appt?.doctor);
    const pat  = patients.find(p => p.id === b.patient);
    return { ...b, appt, doc, pat };
  };

  const handleAdd = async (form) => {
    try { setSaving(true); await createBooking(form); await load(); setModal(null); addToast('Booking created'); }
    catch { addToast('Failed to create booking', 'error'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    try { setSaving(true); await updateBooking(selected.id, form); await load(); setModal(null); addToast('Booking updated'); }
    catch { addToast('Failed to update booking', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { setSaving(true); await deleteBooking(selected.id); await load(); setModal(null); addToast('Booking deleted'); }
    catch { addToast('Failed to delete booking', 'error'); }
    finally { setSaving(false); }
  };

  const enriched = bookings.map(enrich);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      <Topbar title="Bookings" subtitle={`${bookings.length} bookings recorded`} />
      <div className="p-6 space-y-5 flex-1">
        <div className="flex justify-end">
          <button onClick={() => { setSelected(null); setModal('add'); }} className="btn-primary"><Plus size={14} /> New Booking</button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {enriched.map(b => (
              <div key={b.id} className="glass rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-200 group">
                <div className="bg-gradient-to-r from-indigo-600/30 to-teal-600/20 px-5 py-3 border-b border-white/10 flex items-center justify-between">
                  <p className="text-xs font-medium text-slate-300">Booking #{String(b.id).padStart(4, '0')}</p>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={b.appt?.status} />
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button onClick={() => { setSelected(b); setModal('edit'); }} className="w-6 h-6 rounded-lg bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"><Pencil size={10} /></button>
                      <button onClick={() => { setSelected(b); setModal('delete'); }} className="w-6 h-6 rounded-lg bg-rose-500/40 hover:bg-rose-500/60 flex items-center justify-center text-white transition-colors"><Trash2 size={10} /></button>
                    </div>
                  </div>
                </div>
                <div className="p-5 space-y-4">
                  {[
                    { icon: User, color: 'bg-indigo-600/30', iconColor: 'text-indigo-400', label: 'Patient', name: b.pat?.name, sub: `Age ${b.pat?.age} · ${b.pat?.contact}` },
                    { icon: Stethoscope, color: 'bg-teal-600/20', iconColor: 'text-teal-400', label: 'Doctor', name: b.doc?.name, sub: `${b.doc?.field_expertise} · Office ${b.doc?.office_number}` },
                  ].map(({ icon: Icon, color, iconColor, label, name, sub }) => (
                    <div key={label}>
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-full ${color} flex items-center justify-center`}><Icon size={15} className={iconColor} /></div>
                        <div><p className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</p><p className="text-sm font-semibold text-white">{name}</p><p className="text-xs text-slate-500">{sub}</p></div>
                      </div>
                      <div className="h-px bg-white/8 mt-4" />
                    </div>
                  ))}
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-violet-600/20 flex items-center justify-center"><CalendarDays size={15} className="text-violet-400" /></div>
                    <div>
                      <p className="text-[10px] text-slate-500 uppercase tracking-wider">Appointment</p>
                      <p className="text-sm font-semibold text-white">{b.appt ? new Date(b.appt.date_time_start).toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }) : '—'}</p>
                      <p className="text-xs text-slate-500">{b.appt ? `${fmtTime(b.appt.date_time_start)} – ${fmtTime(b.appt.date_time_end)}` : ''}</p>
                    </div>
                  </div>
                </div>
                <div className="px-5 pb-4"><p className="text-[10px] text-slate-600">Booked on {fmt(b.date_of_booking)}</p></div>
              </div>
            ))}
          </div>
        )}
        {!loading && enriched.length === 0 && <div className="text-center py-16"><BookOpen size={32} className="text-slate-700 mx-auto mb-3" /><p className="text-slate-500 text-sm">No bookings found</p></div>}
      </div>
      {modal === 'add' && <Modal title="New Booking" onClose={() => setModal(null)} size="sm"><BookingForm patients={patients} appointments={appointments} doctors={doctors} onSave={handleAdd} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'edit' && selected && <Modal title="Edit Booking" onClose={() => setModal(null)} size="sm"><BookingForm initial={selected} patients={patients} appointments={appointments} doctors={doctors} onSave={handleEdit} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'delete' && selected && <ConfirmDialog title="Delete Booking" message="Delete this booking permanently?" onConfirm={handleDelete} onClose={() => setModal(null)} loading={saving} />}
    </div>
  );
}