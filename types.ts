
import { Database } from './types/supabase';

export enum UserRole {
  ADOPTER = 'ADOPTER',
  SHELTER = 'SHELTER'
}

export enum PetStatus {
  AVAILABLE = 'Disponible',
  FOSTERED = 'En Acogida',
  MEDICAL_PROCESS = 'Proceso Médico',
  ADOPTED = 'Adoptado',
  LOST = 'Perdido'
}

export interface Location {
  lat: number;
  lng: number;
  address?: string;
}

export interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: number;
  size: 'Pequeño' | 'Mediano' | 'Grande' | 'XL';
  weight: number;
  gender: 'Macho' | 'Hembra';
  status: PetStatus;
  images: string[];
  history: string;
  vaccinated: boolean;
  sterilized: boolean;
  specialNeeds: boolean;
  energyLevel: number;
  sociabilityHumans: number;
  sociabilityPets: number;
  trainability: number;
  shelterId: string;
  location?: Location;
  // New Lifestyle Fields
  compatibleWithKids: boolean;
  compatibleWithDogs: boolean;
  compatibleWithCats: boolean;
  hypoallergenic: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  description?: string;
  phone?: string;
  facebook?: string;
  instagram?: string;
}

export interface AdoptionRequest {
  id: string;
  petId: string;
  petName: string;
  petImage: string;
  userId: string;
  status: 'Enviada' | 'En Revisión' | 'Entrevista' | 'Aprobado' | 'Rechazado';
  date: string;
  applicantName: string;
  applicantDni: string;
  applicantPhone: string;
  applicantAddress: string;
  homeType: 'Casa' | 'Departamento' | 'Finca';
  reason: string;
}

export interface MyPet {
  id: string;
  name: string;
  breed: string;
  species: string;
  color: string;
  age: number;
  weight: number;
  behavior: string;
  needs: string;
  habits: string;
  images: string[];
}

export interface LostPet {
  id: string;
  lat: number;
  lng: number;
  name: string;
  breed: string;
  timeLost: string;
  image: string;
  description: string;
  contactName: string;
  contactPhone: string;
}
