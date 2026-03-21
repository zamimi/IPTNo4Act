import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Appointments from './pages/Appointments';
import Bookings from './pages/Bookings';
import { useToast } from './hooks/useToast';

export default function App() {
  const { toasts, addToast, removeToast } = useToast();

  return (
    <BrowserRouter>
      <div className="flex h-screen overflow-hidden bg-slate-950">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"             element={<Dashboard    addToast={addToast} />} />
            <Route path="/patients"     element={<Patients     addToast={addToast} />} />
            <Route path="/doctors"      element={<Doctors      addToast={addToast} />} />
            <Route path="/appointments" element={<Appointments addToast={addToast} />} />
            <Route path="/bookings"     element={<Bookings     addToast={addToast} />} />
          </Routes>
        </main>
        <Toast toasts={toasts} removeToast={removeToast} />
      </div>
    </BrowserRouter>
  );
}