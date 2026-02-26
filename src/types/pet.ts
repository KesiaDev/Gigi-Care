export interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: number;
  weight: number;
  photo_url: string;
  tutor_name: string;
  tutor_phone: string;
  tutor_email: string;
  address: string;
  vet_name: string;
  allergies: string;
  medical_conditions: string;
  feeding_routine: string;
  medications: string;
  behavior_notes: string;
  status: "estável" | "monitoramento" | "atenção";
  tags: string[];
  urgent_alert: string;
  created_at: string;
}

export interface Visit {
  id: string;
  pet_id: string;
  date: string;
  duration: number;
  food_status: string;
  water_status: string;
  evacuation_status: string;
  medication_given: boolean;
  behavior_status: string;
  notes: string;
  created_at: string;
}

export interface PetDocument {
  id: string;
  pet_id: string;
  file_url: string;
  type: "receita" | "exame" | "outro";
  created_at: string;
}

export interface User {
  id: string;
  email: string;
  role: string;
}

export interface DashboardStats {
  total_pets: number;
  active_pets: number;
  medication_alerts: number;
  upcoming_visits: number;
}
