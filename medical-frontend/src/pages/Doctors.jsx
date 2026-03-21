import { useState, useEffect } from 'react';
import { getDoctors, createDoctor, updateDoctor, deleteDoctor, getAppointments } from '../data/api';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { Plus, Search, Stethoscope, Phone, Mail, Hash, Pencil, Trash2, Loader2 } from 'lucide-react';

const EMPTY = { name: '', field_expertise: '', contact: '', email: '', office_number: '' };

const specialtyColors = {
  Cardiology:         'from-rose-500 to-pink-600',
  Neurology:          'from-violet-500 to-purple-600',
  Pediatrics:         'from-teal-500 to-cyan-600',
  Orthopedics:        'from-amber-500 to-orange-600',
  Dermatology:        'from-indigo-500 to-blue-600',
  'General Medicine': 'from-slate-500 to-slate-600',
};

function DoctorCard({ d, apptCount, onEdit, onDelete }) {
  const gradClass = specialtyColors[d.field_expertise] || 'from-slate-500 to-slate-600';
  return (
    <div className="glass rounded-2xl overflow-hidden hover:border-white/20 transition-all duration-200 group">
      <div className={`bg-gradient-to-r ${gradClass} p-5 relative`}>
        <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-lg font-bold text-white">
          {d.name.split(' ')[1]?.[0] || 'D'}
        </div>
        <div className="absolute top-4 right-4 bg-white/20 backdrop-blur rounded-lg px-2.5 py-1 text-xs font-medium text-white">
          {d.field_expertise}
        </div>
        <div className="absolute bottom-3 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
          <button onClick={() => onEdit(d)} className="w-7 h-7 rounded-lg bg-white/20 hover:bg-white/40 flex items-center justify-center text-white transition-colors"><Pencil size={11} /></button>
          <button onClick={() => onDelete(d)} className="w-7 h-7 rounded-lg bg-rose-500/40 hover:bg-rose-500/70 flex items-center justify-center text-white transition-colors"><Trash2 size={11} /></button>
        </div>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <p className="text-sm font-semibold text-white">{d.name}</p>
          <p className="text-xs text-slate-500">{apptCount} appointment{apptCount !== 1 ? 's' : ''}</p>
        </div>
        <div className="space-y-2">
          {[{ icon: Hash, value: `Office ${d.office_number}` }, { icon: Phone, value: d.contact }, { icon: Mail, value: d.email }].map(({ icon: Icon, value }) => (
            <div key={value} className="flex items-center gap-2">
              <Icon size={12} className="text-slate-500 flex-shrink-0" />
              <p className="text-xs text-slate-400 truncate">{value}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DoctorForm({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState(initial
    ? { name: initial.name, field_expertise: initial.field_expertise, contact: initial.contact, email: initial.email, office_number: initial.office_number }
    : EMPTY
  );
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const specialties = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'General Medicine', 'Other'];

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ ...form, office_number: parseInt(form.office_number) }); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Full Name</label>
          <input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Dr. Elena Reyes"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-400 transition-all" />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Field of Expertise</label>
          <select required value={form.field_expertise} onChange={e => set('field_expertise', e.target.value)}
            className="w-full bg-slate-800 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-400 transition-all">
            <option value="">Select specialty</option>
            {specialties.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Office Number</label>
          <input required type="number" value={form.office_number} onChange={e => set('office_number', e.target.value)} placeholder="101"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-400 transition-all" />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Contact</label>
          <input required value={form.contact} onChange={e => set('contact', e.target.value)} placeholder="+63 2 8123 4567"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-400 transition-all" />
        </div>
        <div>
          <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">Email</label>
          <input required type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="doctor@medcare.ph"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-400 transition-all" />
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-medium transition-colors">Cancel</button>
        <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <Loader2 size={14} className="animate-spin" />}
          {initial ? 'Save Changes' : 'Add Doctor'}
        </button>
      </div>
    </form>
  );
}

export default function Doctors({ addToast }) {
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { setLoading(true); const [d, a] = await Promise.all([getDoctors(), getAppointments()]); setDoctors(d); setAppointments(a); }
    catch { addToast('Failed to load doctors', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (form) => {
    try { setSaving(true); await createDoctor(form); await load(); setModal(null); addToast('Doctor added successfully'); }
    catch { addToast('Failed to add doctor', 'error'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    try { setSaving(true); await updateDoctor(selected.id, form); await load(); setModal(null); addToast('Doctor updated'); }
    catch { addToast('Failed to update doctor', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { setSaving(true); await deleteDoctor(selected.id); await load(); setModal(null); addToast('Doctor deleted'); }
    catch { addToast('Failed to delete doctor', 'error'); }
    finally { setSaving(false); }
  };

  const filtered = doctors.filter(d =>
    d.name?.toLowerCase().includes(search.toLowerCase()) ||
    d.field_expertise?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      <Topbar title="Doctors" subtitle={`${doctors.length} medical professionals`} />
      <div className="p-6 space-y-5 flex-1">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search doctors or specialty…"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-all" />
          </div>
          <button onClick={() => { setSelected(null); setModal('add'); }} className="btn-primary">
            <Plus size={14} /> Add Doctor
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(d => (
              <DoctorCard key={d.id} d={d} apptCount={appointments.filter(a => a.doctor === d.id).length}
                onEdit={(d) => { setSelected(d); setModal('edit'); }}
                onDelete={(d) => { setSelected(d); setModal('delete'); }}
              />
            ))}
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16"><Stethoscope size={32} className="text-slate-700 mx-auto mb-3" /><p className="text-slate-500 text-sm">No doctors found</p></div>
        )}
      </div>
      {modal === 'add' && <Modal title="Add New Doctor" onClose={() => setModal(null)} size="md"><DoctorForm onSave={handleAdd} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'edit' && selected && <Modal title="Edit Doctor" onClose={() => setModal(null)} size="md"><DoctorForm initial={selected} onSave={handleEdit} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'delete' && selected && <ConfirmDialog title="Delete Doctor" message={`Delete ${selected.name}? All their appointments may be affected.`} onConfirm={handleDelete} onClose={() => setModal(null)} loading={saving} />}
    </div>
  );
}