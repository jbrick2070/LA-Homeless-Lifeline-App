export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface ResourceItem {
  id: string; // Added for saving/bookmarking
  name: string;
  address?: string;
  description: string;
  type: 'FOOD' | 'SHELTER' | 'HEALTH' | 'PETS' | 'OTHER';
  conditions: string[]; // e.g., "Sobriety Required", "Women Only"
  openStatus?: string; // e.g. "OPEN", "CLOSED", "CLOSES 5PM"
  mapUri?: string; // URL from Google Maps Grounding
  distance?: string;
  isOpen?: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  isCompleted: boolean;
  category: 'DOCUMENTS' | 'ACTIONS' | 'HEALTH';
}

export interface UserFinancials {
  monthlyIncome: number;
  savings: number;
  householdSize: number;
  isHomeless: boolean;
  isVeteran: boolean;
  hasDisability: boolean;
}

export interface EligibilityResult {
  program: string;
  likelyEligible: boolean;
  reason: string;
  link?: string;
}

export type TabType = 'FINDER' | 'CHECKLIST' | 'ELIGIBILITY' | 'HEALTH';