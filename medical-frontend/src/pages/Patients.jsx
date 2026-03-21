import { useState, useEffect } from 'react';
import { getPatients, createPatient, updatePatient, deletePatient } from '../data/api';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import { Plus, Search, User, Phone, Mail, Weight, Ruler, AlertTriangle, Pencil, Trash2, Loader2 } from 'lucide-react';

const EMPTY = { name: '', age: '', weight: '', height: '', allergies: '', contact: '', email: '' };

function PatientCard({ p, onEdit, onDelete }) {
  return (
    <div className="glass rounded-2xl p-5 hover:border-indigo-500/30 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-sm font-bold text-white shadow-lg">
            {p.name[0]}
          </div>
          <div>
            <p className="text-sm font-semibold text-white">{p.name}</p>
            <p className="text-xs text-slate-500">Age {p.age}</p>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
          <button onClick={() => onEdit(p)} className="w-7 h-7 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/40 flex items-center justify-center text-indigo-400 transition-colors">
            <Pencil size={12} />
          </button>
          <button onClick={() => onDelete(p)} className="w-7 h-7 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 flex items-center justify-center text-rose-400 transition-colors">
            <Trash2 size={12} />
          </button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: Weight, label: 'Weight',  value: p.weight },
          { icon: Ruler,  label: 'Height',  value: p.height },
          { icon: Phone,  label: 'Contact', value: p.contact, full: true },
          { icon: Mail,   label: 'Email',   value: p.email,   full: true },
        ].map(({ icon: Icon, label, value, full }) => (
          <div key={label} className={`bg-white/5 rounded-xl p-2.5 ${full ? 'col-span-2' : ''}`}>
            <div className="flex items-center gap-1.5">
              <Icon size={11} className="text-slate-500" />
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">{label}</p>
            </div>
            <p className="text-xs text-slate-300 mt-1 truncate">{value}</p>
          </div>
        ))}
        {p.allergies && p.allergies !== 'None' && p.allergies !== '' && (
          <div className="col-span-2 bg-rose-400/10 rounded-xl p-2.5 flex items-center gap-2">
            <AlertTriangle size={12} className="text-rose-400 flex-shrink-0" />
            <p className="text-xs text-rose-300">Allergic to: <span className="font-medium">{p.allergies}</span></p>
          </div>
        )}
      </div>
    </div>
  );
}

function PatientForm({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState(initial || EMPTY);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...form, age: parseInt(form.age) });
  };

  const fields = [
    { key: 'name',      label: 'Full Name',          type: 'text',   placeholder: 'Maria Santos',       col: 2 },
    { key: 'age',       label: 'Age',                type: 'number', placeholder: '34',                 col: 1 },
    { key: 'weight',    label: 'Weight',             type: 'text',   placeholder: '58kg',               col: 1 },
    { key: 'height',    label: 'Height',             type: 'text',   placeholder: '162cm',              col: 1 },
    { key: 'allergies', label: 'Allergies',          type: 'text',   placeholder: 'Penicillin or None', col: 1 },
    { key: 'contact',   label: 'Contact',            type: 'text',   placeholder: '+63 912 345 6789',   col: 1 },
    { key: 'email',     label: 'Email',              type: 'email',  placeholder: 'patient@email.com',  col: 1 },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {fields.map(({ key, label, type, placeholder, col }) => (
          <div key={key} className={col === 2 ? 'col-span-2' : ''}>
            <label className="text-[10px] text-slate-500 uppercase tracking-wider mb-1 block">{label}</label>
            <input required type={type} value={form[key]} onChange={e => set(key, e.target.value)} placeholder={placeholder}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-indigo-400 transition-all" />
          </div>
        ))}
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-sm font-medium transition-colors">Cancel</button>
        <button type="submit" disabled={loading} className="flex-1 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
          {loading && <Loader2 size={14} className="animate-spin" />}
          {initial ? 'Save Changes' : 'Add Patient'}
        </button>
      </div>
    </form>
  );
}

export default function Patients({ addToast }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { setLoading(true); setPatients(await getPatients()); }
    catch { addToast('Failed to load patients', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleAdd = async (form) => {
    try { setSaving(true); await createPatient(form); await load(); setModal(null); addToast('Patient added successfully'); }
    catch { addToast('Failed to add patient', 'error'); }
    finally { setSaving(false); }
  };

  const handleEdit = async (form) => {
    try { setSaving(true); await updatePatient(selected.id, form); await load(); setModal(null); addToast('Patient updated'); }
    catch { addToast('Failed to update patient', 'error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { setSaving(true); await deletePatient(selected.id); await load(); setModal(null); addToast('Patient deleted'); }
    catch { addToast('Failed to delete patient', 'error'); }
    finally { setSaving(false); }
  };

  const filtered = patients.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-slate-950">
      <Topbar title="Patients" subtitle={`${patients.length} registered patients`} />
      <div className="p-6 space-y-5 flex-1">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients…"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-8 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400 transition-all" />
          </div>
          <button onClick={() => { setSelected(null); setModal('add'); }} className="btn-primary">
            <Plus size={14} /> Add Patient
          </button>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 size={28} className="animate-spin text-indigo-400" /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(p => (
              <PatientCard key={p.id} p={p}
                onEdit={(p) => { setSelected(p); setModal('edit'); }}
                onDelete={(p) => { setSelected(p); setModal('delete'); }}
              />
            ))}
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16"><User size={32} className="text-slate-700 mx-auto mb-3" /><p className="text-slate-500 text-sm">No patients found</p></div>
        )}
      </div>

      {modal === 'add' && <Modal title="Add New Patient" onClose={() => setModal(null)} size="md"><PatientForm onSave={handleAdd} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'edit' && selected && <Modal title="Edit Patient" onClose={() => setModal(null)} size="md"><PatientForm initial={selected} onSave={handleEdit} onClose={() => setModal(null)} loading={saving} /></Modal>}
      {modal === 'delete' && selected && <ConfirmDialog title="Delete Patient" message={`Are you sure you want to delete ${selected.name}? This action cannot be undone.`} onConfirm={handleDelete} onClose={() => setModal(null)} loading={saving} />}
    </div>
  );
}