export interface CVData {
  text: string;
  jobDescription?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export enum AppState {
  SETUP = 'SETUP',
  INTERVIEW = 'INTERVIEW',
  FEEDBACK = 'FEEDBACK' // Placeholder for future expansion
}

export type VoiceName = 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';

export interface InterviewConfig {
  cvText: string;
  context: string;
  voice: VoiceName;
}
