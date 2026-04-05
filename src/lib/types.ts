export type Role = 'admin' | 'superadmin';

export interface User {
  id: string;
  email: string;
  role: Role;
  isPreAuthorized?: boolean;
}

export interface Doctor {
  id: string;
  name: string;
}

export interface Treatment {
  id: string;
  name: string;
  cost: number;
}

export interface Appointment {
  id: string;
  patientName: string;
  phone: string;
  age: number;
  doctorId: string;
  doctorName: string;
  treatmentId: string;
  treatmentName: string;
  treatmentCost: number;
  discount: number;
  finalCost: number;
  dateTime: string;
  medicalHistory: string;
  status: 'Pending' | 'Done';
  createdAt: string;
}
