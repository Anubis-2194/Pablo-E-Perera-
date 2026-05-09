import { Timestamp } from 'firebase/firestore';

export interface Activity {
  id?: string;
  area: string;
  activityName: string;
  date: string; // ISO string for easier filtering and manipulation in JS
  totalParticipants: number;
  childrenBoys: number;
  childrenGirls: number;
  adultsMen: number;
  adultsWomen: number;
  observations: string;
  createdBy: string;
  createdAt: Timestamp;
}

export interface ActivityFilter {
  year?: number;
  month?: number;
  week?: number;
  area?: string;
}
