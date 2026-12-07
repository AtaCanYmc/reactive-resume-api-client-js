export interface CareerProfile {
  id?: string;
  summary?: string;
  headline?: string;
  skills?: string[];
  experienceYears?: number;
  [key: string]: unknown;
}

export interface CareerFact {
  id: string;
  category?: string;
  content: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CareerFactCreate {
  content: string;
  category?: string;
}
