export type ApptStatus = 'confirmed' | 'checkedIn' | 'completed' | 'noShow'
export type DoctorStatus = 'available' | 'inConsultation' | 'off'
export type RoomStatus = 'occupied' | 'available' | 'cleaning'
export type InvoiceStatus = 'paid' | 'pending' | 'overdue'

export interface Doctor {
  id: string
  name: string
  specialty: string
  shift: string
  status: DoctorStatus
}

export const DOCTORS: Doctor[] = [
  { id: 'DR-01', name: 'Dr. Sara Haddad', specialty: 'General Practice', shift: '08:00 – 16:00', status: 'available' },
  { id: 'DR-02', name: 'Dr. Omar Nasser', specialty: 'Pediatrics', shift: '09:00 – 17:00', status: 'inConsultation' },
  { id: 'DR-03', name: 'Dr. Lina Farouk', specialty: 'Dermatology', shift: '08:00 – 14:00', status: 'available' },
  { id: 'DR-04', name: 'Dr. Karim Aziz', specialty: 'Cardiology', shift: '10:00 – 18:00', status: 'inConsultation' },
  { id: 'DR-05', name: 'Dr. Mona Salem', specialty: 'Dentistry', shift: '09:00 – 15:00', status: 'off' },
  { id: 'DR-06', name: 'Dr. Youssef Hale', specialty: 'Orthopedics', shift: '11:00 – 19:00', status: 'available' },
]

export interface Patient {
  id: string
  name: string
  phone: string
  email: string
  lastVisit: string
  age: number
}

export const PATIENTS: Patient[] = [
  { id: 'PT-01', name: 'Layla Mansour', phone: '+20 100 234 5678', email: 'layla.mansour@example.com', lastVisit: '2026-11-13', age: 34 },
  { id: 'PT-02', name: 'Omar Khalil', phone: '+20 101 345 6789', email: 'omar.khalil@example.com', lastVisit: '2026-11-20', age: 41 },
  { id: 'PT-03', name: 'Hana Youssef', phone: '+20 102 456 7890', email: 'hana.youssef@example.com', lastVisit: '2026-11-06', age: 58 },
  { id: 'PT-04', name: 'Adam Ibrahim', phone: '+20 103 567 8901', email: 'adam.ibrahim@example.com', lastVisit: '2026-10-30', age: 27 },
  { id: 'PT-05', name: 'Sara Mahmoud', phone: '+20 104 678 9012', email: 'sara.mahmoud@example.com', lastVisit: '2026-11-18', age: 29 },
  { id: 'PT-06', name: 'Nour Hassan', phone: '+20 105 789 0123', email: 'nour.hassan@example.com', lastVisit: '2026-11-10', age: 45 },
  { id: 'PT-07', name: 'Tarek Aziz', phone: '+20 106 890 1234', email: 'tarek.aziz@example.com', lastVisit: '2026-11-24', age: 52 },
  { id: 'PT-08', name: 'Maya Samir', phone: '+20 107 901 2345', email: 'maya.samir@example.com', lastVisit: '2026-11-02', age: 8 },
]

export interface Appointment {
  id: string
  time: string
  date: string
  patientId: string
  doctorId: string
  reason: string
  status: ApptStatus
}

export const APPOINTMENTS: Appointment[] = [
  { id: 'APT-01', time: '09:00', date: '2026-11-27', patientId: 'PT-01', doctorId: 'DR-01', reason: 'General check-up', status: 'confirmed' },
  { id: 'APT-02', time: '09:30', date: '2026-11-27', patientId: 'PT-02', doctorId: 'DR-02', reason: 'Vaccination', status: 'checkedIn' },
  { id: 'APT-03', time: '10:00', date: '2026-11-27', patientId: 'PT-03', doctorId: 'DR-04', reason: 'Cardiology follow-up', status: 'completed' },
  { id: 'APT-04', time: '10:30', date: '2026-11-27', patientId: 'PT-04', doctorId: 'DR-03', reason: 'Skin consultation', status: 'confirmed' },
  { id: 'APT-05', time: '11:00', date: '2026-11-27', patientId: 'PT-05', doctorId: 'DR-05', reason: 'Dental cleaning', status: 'confirmed' },
  { id: 'APT-06', time: '11:30', date: '2026-11-27', patientId: 'PT-06', doctorId: 'DR-06', reason: 'Knee pain', status: 'checkedIn' },
  { id: 'APT-07', time: '12:00', date: '2026-11-27', patientId: 'PT-07', doctorId: 'DR-01', reason: 'Blood pressure review', status: 'completed' },
  { id: 'APT-08', time: '13:00', date: '2026-11-27', patientId: 'PT-08', doctorId: 'DR-02', reason: 'Child check-up', status: 'confirmed' },
  { id: 'APT-09', time: '13:30', date: '2026-11-27', patientId: 'PT-01', doctorId: 'DR-03', reason: 'Mole check', status: 'noShow' },
  { id: 'APT-10', time: '14:00', date: '2026-11-27', patientId: 'PT-02', doctorId: 'DR-04', reason: 'ECG review', status: 'confirmed' },
]

export interface Room {
  id: string
  name: string
  kind: string
  status: RoomStatus
}

export const ROOMS: Room[] = [
  { id: 'RM-101', name: 'Room 101', kind: 'Exam room', status: 'occupied' },
  { id: 'RM-102', name: 'Room 102', kind: 'Exam room', status: 'occupied' },
  { id: 'RM-103', name: 'Room 103', kind: 'Exam room', status: 'available' },
  { id: 'RM-104', name: 'Room 104', kind: 'Consultation', status: 'occupied' },
  { id: 'RM-105', name: 'Room 105', kind: 'Consultation', status: 'available' },
  { id: 'RM-106', name: 'Room 106', kind: 'Treatment', status: 'occupied' },
  { id: 'RM-107', name: 'Room 107', kind: 'Treatment', status: 'cleaning' },
  { id: 'RM-108', name: 'Room 108', kind: 'Dental suite', status: 'occupied' },
]

export interface Invoice {
  id: string
  patientId: string
  service: string
  date: string
  amountCents: number
  status: InvoiceStatus
}

// Money is stored in integer cents so sums are exact.
// Paid: 12000 + 8500 + 24000 + 6000 = 50500 ($505.00)
// Pending: 15000 + 9500 + 18000 = 42500 ($425.00)
// Overdue: 22000 + 7500 + 13500 = 43000 ($430.00)
// Total billed: 136000 ($1,360.00); outstanding (pending + overdue): 85500 ($855.00)
export const INVOICES: Invoice[] = [
  { id: 'INV-001', patientId: 'PT-01', service: 'General check-up', date: '2026-11-13', amountCents: 12000, status: 'paid' },
  { id: 'INV-002', patientId: 'PT-02', service: 'Vaccination', date: '2026-11-20', amountCents: 8500, status: 'paid' },
  { id: 'INV-003', patientId: 'PT-03', service: 'Cardiology consultation', date: '2026-11-06', amountCents: 24000, status: 'paid' },
  { id: 'INV-004', patientId: 'PT-04', service: 'Skin consultation', date: '2026-10-30', amountCents: 6000, status: 'paid' },
  { id: 'INV-005', patientId: 'PT-01', service: 'Blood tests', date: '2026-11-13', amountCents: 15000, status: 'pending' },
  { id: 'INV-006', patientId: 'PT-05', service: 'Dental cleaning', date: '2026-11-18', amountCents: 9500, status: 'pending' },
  { id: 'INV-007', patientId: 'PT-02', service: 'ECG', date: '2026-11-20', amountCents: 18000, status: 'pending' },
  { id: 'INV-008', patientId: 'PT-03', service: 'Heart ultrasound', date: '2026-10-22', amountCents: 22000, status: 'overdue' },
  { id: 'INV-009', patientId: 'PT-04', service: 'Allergy test', date: '2026-10-15', amountCents: 7500, status: 'overdue' },
  { id: 'INV-010', patientId: 'PT-06', service: 'Physiotherapy session', date: '2026-10-28', amountCents: 13500, status: 'overdue' },
]

export interface WeekDay {
  day: string
  count: number
}

// Appointments per day, Mon–Sun. Friday (today) has 10, matching the schedule above.
// Total: 14 + 18 + 12 + 16 + 10 + 8 + 0 = 78
export const WEEK_APPOINTMENTS: WeekDay[] = [
  { day: 'Mon', count: 14 },
  { day: 'Tue', count: 18 },
  { day: 'Wed', count: 12 },
  { day: 'Thu', count: 16 },
  { day: 'Fri', count: 10 },
  { day: 'Sat', count: 8 },
  { day: 'Sun', count: 0 },
]

export function patientName(patients: Patient[], id: string): string {
  return patients.find((p) => p.id === id)?.name ?? id
}

export function doctorName(doctors: Doctor[], id: string): string {
  return doctors.find((d) => d.id === id)?.name ?? id
}
