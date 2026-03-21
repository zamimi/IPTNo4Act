const BASE_URL = 'http://localhost:8000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error('API Error:', res.status, err);  // ← shows exact Django error
    throw new Error(JSON.stringify(err) || `HTTP ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

// Patients
export const getPatients    = ()       => request('/patients/');
export const createPatient  = (data)   => request('/patients/', { method: 'POST', body: JSON.stringify(data) });
export const updatePatient  = (id, d)  => request(`/patients/${id}/`, { method: 'PUT', body: JSON.stringify(d) });
export const deletePatient  = (id)     => request(`/patients/${id}/`, { method: 'DELETE' });

// Doctors
export const getDoctors     = ()       => request('/doctors/');
export const createDoctor   = (data)   => request('/doctors/', { method: 'POST', body: JSON.stringify(data) });
export const updateDoctor   = (id, d)  => request(`/doctors/${id}/`, { method: 'PUT', body: JSON.stringify(d) });
export const deleteDoctor   = (id)     => request(`/doctors/${id}/`, { method: 'DELETE' });

// Appointments
export const getAppointments   = ()       => request('/appointments/');
export const createAppointment = (data)   => request('/appointments/', { method: 'POST', body: JSON.stringify(data) });
export const updateAppointment = (id, d)  => request(`/appointments/${id}/`, { method: 'PUT', body: JSON.stringify(d) });
export const deleteAppointment = (id)     => request(`/appointments/${id}/`, { method: 'DELETE' });

// Bookings
export const getBookings    = ()       => request('/bookings/');
export const createBooking  = (data)   => request('/bookings/', { method: 'POST', body: JSON.stringify(data) });
export const updateBooking  = (id, d)  => request(`/bookings/${id}/`, { method: 'PUT', body: JSON.stringify(d) });
export const deleteBooking  = (id)     => request(`/bookings/${id}/`, { method: 'DELETE' });