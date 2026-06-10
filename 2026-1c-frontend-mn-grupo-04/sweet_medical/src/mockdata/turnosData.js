// Importamos las imágenes locales de los médicos
import imgMartinGonzalez from '../assets/martin-gonzalez.jpeg';
import imgLauraFernandez from '../assets/laura-fernandez.png';
import imgRicardoSosa from '../assets/ricardo-sosa.jpg';
import imgAnaPereyra from '../assets/ana-pereyra.jpg';
import imgPabloRuiz from '../assets/pablo-ruiz.webp';
import imgValeriaLopez from '../assets/valeria-lopez.jpeg';

export const mockMedicos = [
  {
    id: 1,
    nombre: 'Dr. Martín González',
    especialidad: 'Cardiología',
    sede: 'Sede Centro',
    imagen: imgMartinGonzalez,
    disponibilidad: ['Lunes', 'Miércoles', 'Viernes'],
  },
  {
    id: 2,
    nombre: 'Dra. Laura Fernández',
    especialidad: 'Pediatría',
    sede: 'Sede Palermo',
    imagen: imgLauraFernandez,
    disponibilidad: ['Martes', 'Jueves'],
  },
  {
    id: 3,
    nombre: 'Dr. Ricardo Sosa',
    especialidad: 'Clínica Médica',
    sede: 'Sede Belgrano',
    imagen: imgRicardoSosa,
    disponibilidad: ['Lunes', 'Martes', 'Jueves'],
  },
  {
    id: 4,
    nombre: 'Dra. Ana Pereyra',
    especialidad: 'Dermatología',
    sede: 'Sede Centro',
    imagen: imgAnaPereyra,
    disponibilidad: ['Miércoles', 'Viernes'],
  },
  {
    id: 5,
    nombre: 'Dr. Pablo Ruiz',
    especialidad: 'Traumatología',
    sede: 'Sede Palermo',
    imagen: imgPabloRuiz,
    disponibilidad: ['Lunes', 'Viernes'],
  },
  {
    id: 6,
    nombre: 'Dra. Valeria López',
    especialidad: 'Ginecología',
    sede: 'Sede Belgrano',
    imagen: imgValeriaLopez,
    disponibilidad: ['Martes', 'Miércoles', 'Viernes'],
  },
];

export const mockTurnosDisponibles = [
  {
    id: 101,
    medicoId: 1,
    medico: 'Dr. Martín González',
    especialidad: 'Cardiología',
    practica: 'Consulta general',
    sede: 'Sede Centro',
    fecha: '2026-06-10',
    hora: '09:00',
    costoBase: 8500,
    cobertura: 'total',
    costoPaciente: 0,
  },
  {
    id: 102,
    medicoId: 1,
    medico: 'Dr. Martín González',
    especialidad: 'Cardiología',
    practica: 'Electrocardiograma',
    sede: 'Sede Centro',
    fecha: '2026-06-10',
    hora: '10:00',
    costoBase: 12000,
    cobertura: 'parcial',
    costoPaciente: 3000,
  },
  {
    id: 103,
    medicoId: 2,
    medico: 'Dra. Laura Fernández',
    especialidad: 'Pediatría',
    practica: 'Consulta general',
    sede: 'Sede Palermo',
    fecha: '2026-06-11',
    hora: '11:00',
    costoBase: 7000,
    cobertura: 'total',
    costoPaciente: 0,
  },
  {
    id: 104,
    medicoId: 3,
    medico: 'Dr. Ricardo Sosa',
    especialidad: 'Clínica Médica',
    practica: 'Consulta general',
    sede: 'Sede Belgrano',
    fecha: '2026-06-12',
    hora: '14:00',
    costoBase: 7500,
    cobertura: 'total',
    costoPaciente: 0,
  },
  {
    id: 105,
    medicoId: 4,
    medico: 'Dra. Ana Pereyra',
    especialidad: 'Dermatología',
    practica: 'Consulta general',
    sede: 'Sede Centro',
    fecha: '2026-06-13',
    hora: '09:30',
    costoBase: 9000,
    cobertura: 'parcial',
    costoPaciente: 2500,
  },
  {
    id: 106,
    medicoId: 5,
    medico: 'Dr. Pablo Ruiz',
    especialidad: 'Traumatología',
    practica: 'Consulta + Rx',
    sede: 'Sede Palermo',
    fecha: '2026-06-13',
    hora: '15:00',
    costoBase: 15000,
    cobertura: 'no cubierta',
    costoPaciente: 15000,
  },
  {
    id: 107,
    medicoId: 6,
    medico: 'Dra. Valeria López',
    especialidad: 'Ginecología',
    practica: 'Consulta general',
    sede: 'Sede Belgrano',
    fecha: '2026-06-16',
    hora: '10:00',
    costoBase: 8000,
    cobertura: 'total',
    costoPaciente: 0,
  },
];

export const mockTurnosPaciente = [
  {
    id: 201,
    medico: 'Dr. Martín González',
    especialidad: 'Cardiología',
    fecha: '2026-10-16',
    hora: '09:00',
    estado: 'APROBADO',
    nroAutorizacion: '21047405',
  },
  {
    id: 202,
    medico: 'Dra. Laura Fernández',
    especialidad: 'Pediatría',
    fecha: '2026-09-03',
    hora: '11:00',
    estado: 'APROBADO',
    nroAutorizacion: '20883700',
  },
  {
    id: 203,
    medico: 'Dr. Ricardo Sosa',
    especialidad: 'Clínica Médica',
    fecha: '2026-08-29',
    hora: '14:00',
    estado: 'APROBADO',
    nroAutorizacion: '20866636',
  },
];

export const especialidades = [
  'Cardiología', 'Pediatría', 'Clínica Médica',
  'Dermatología', 'Traumatología', 'Ginecología',
];

export const sedes = ['Sede Centro', 'Sede Palermo', 'Sede Belgrano'];


export const getTurnosDisponibles = () =>
    new Promise((resolve) => {
      setTimeout(() => resolve(mockTurnosDisponibles), 800);
    });


export const mockTurnosMedico = [
  {
    id: 301,
    medicoId: 1,
    paciente: { id: 10, nombre: 'Carlos Ramírez', dni: '32.541.890' },
    especialidad: 'Cardiología',
    practica: 'Consulta general',
    sede: 'Sede Centro',
    fecha: '2026-06-10',
    hora: '09:00',
    estadoReal: 'RESERVADO',
  },
  {
    id: 302,
    medicoId: 1,
    paciente: { id: 11, nombre: 'María Suárez', dni: '28.774.321' },
    especialidad: 'Cardiología',
    practica: 'Electrocardiograma',
    sede: 'Sede Centro',
    fecha: '2026-06-10',
    hora: '10:00',
    estadoReal: 'RESERVADO',
  },
  {
    id: 303,
    medicoId: 1,
    paciente: { id: 12, nombre: 'Jorge Álvarez', dni: '40.112.567' },
    especialidad: 'Cardiología',
    practica: 'Control post-operatorio',
    sede: 'Sede Centro',
    fecha: '2026-06-12',
    hora: '11:30',
    estadoReal: 'RESERVADO',
  },
];


export const getTurnosMedico = () =>
    new Promise((resolve) => {
      setTimeout(() => resolve(mockTurnosMedico), 800);
    });