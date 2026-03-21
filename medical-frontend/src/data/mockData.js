export const patients = [
  { id: 1, name: 'Maria Santos', age: 34, weight: '58kg', height: '162cm', allergies: 'Penicillin', contact: '+63 912 345 6789', email: 'maria.santos@email.com' },
  { id: 2, name: 'Juan dela Cruz', age: 52, weight: '78kg', height: '170cm', allergies: 'None', contact: '+63 917 234 5678', email: 'juan.delacruz@email.com' },
  { id: 3, name: 'Ana Reyes', age: 28, weight: '52kg', height: '155cm', allergies: 'Aspirin, Shellfish', contact: '+63 919 876 5432', email: 'ana.reyes@email.com' },
  { id: 4, name: 'Carlos Mendoza', age: 45, weight: '85kg', height: '175cm', allergies: 'Latex', contact: '+63 918 765 4321', email: 'carlos.mendoza@email.com' },
  { id: 5, name: 'Luz Garcia', age: 61, weight: '65kg', height: '158cm', allergies: 'Sulfa drugs', contact: '+63 920 111 2222', email: 'luz.garcia@email.com' },
  { id: 6, name: 'Roberto Lim', age: 39, weight: '72kg', height: '168cm', allergies: 'None', contact: '+63 916 333 4444', email: 'roberto.lim@email.com' },
];

export const doctors = [
  { id: 1, name: 'Dr. Elena Reyes', fieldexpertise: 'Cardiology', contact: '+63 2 8123 4567', email: 'e.reyes@medcare.ph', officenumber: 101 },
  { id: 2, name: 'Dr. Marco Villareal', fieldexpertise: 'Neurology', contact: '+63 2 8234 5678', email: 'm.villareal@medcare.ph', officenumber: 204 },
  { id: 3, name: 'Dr. Sofia Tan', fieldexpertise: 'Pediatrics', contact: '+63 2 8345 6789', email: 's.tan@medcare.ph', officenumber: 105 },
  { id: 4, name: 'Dr. Ricardo Bautista', fieldexpertise: 'Orthopedics', contact: '+63 2 8456 7890', email: 'r.bautista@medcare.ph', officenumber: 310 },
  { id: 5, name: 'Dr. Carmen Ocampo', fieldexpertise: 'Dermatology', contact: '+63 2 8567 8901', email: 'c.ocampo@medcare.ph', officenumber: 202 },
];

export const appointments = [
  { id: 1, doctor: 1, datetimestart: '2025-03-22T09:00:00', datetimeend: '2025-03-22T09:30:00', status: 'Available' },
  { id: 2, doctor: 1, datetimestart: '2025-03-22T10:00:00', datetimeend: '2025-03-22T10:30:00', status: 'Booked' },
  { id: 3, doctor: 2, datetimestart: '2025-03-22T11:00:00', datetimeend: '2025-03-22T11:30:00', status: 'Available' },
  { id: 4, doctor: 3, datetimestart: '2025-03-23T14:00:00', datetimeend: '2025-03-23T14:30:00', status: 'Completed' },
  { id: 5, doctor: 4, datetimestart: '2025-03-24T08:30:00', datetimeend: '2025-03-24T09:00:00', status: 'Cancelled' },
  { id: 6, doctor: 5, datetimestart: '2025-03-24T15:00:00', datetimeend: '2025-03-24T15:30:00', status: 'Available' },
  { id: 7, doctor: 2, datetimestart: '2025-03-25T10:30:00', datetimeend: '2025-03-25T11:00:00', status: 'Booked' },
];

export const bookings = [
  { id: 1, dateofbooking: '2025-03-20T08:30:00', appointment: 2, patient: 1 },
  { id: 2, dateofbooking: '2025-03-19T14:00:00', appointment: 4, patient: 3 },
  { id: 3, dateofbooking: '2025-03-21T10:00:00', appointment: 7, patient: 2 },
];

export const getDoctor = (id) => doctors.find(d => d.id === id);
export const getPatient = (id) => patients.find(p => p.id === id);
export const getAppointment = (id) => appointments.find(a => a.id === id);