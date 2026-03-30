export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT'
}

export enum ClassLevel {
  CLASS_10 = '10',
  CLASS_11 = '11',
  CLASS_12 = '12'
}

export enum AccountStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  BANNED = 'BANNED'
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  passwordHash: string; // Stored as hash
  role: UserRole;
  classLevel?: ClassLevel;
  securityKey?: string; // Generated on signup
  status: AccountStatus;
  // Security Locking Fields
  failedLoginAttempts?: number;
  lockoutUntil?: string; // ISO Date string
}

export interface Book {
  id: string;
  name: string;
  classLevel: ClassLevel;
  coverImage?: string;
  description?: string;
}

export interface Chapter {
  id: string;
  bookId: string;
  title: string;
  videoUrl?: string; // Mock URL or ObjectURL
  qaPdfUrl?: string;
  mcqPdfUrl?: string;
}

export interface ClassChangeRequest {
  id: string;
  userId: string;
  oldClass: ClassLevel;
  newClass: ClassLevel;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestDate: string;
}

export interface SignupRequest {
  userId: string;
  user: User;
}

// Mock Database Structure
export interface AppData {
  users: User[];
  books: Book[];
  chapters: Chapter[];
  classChangeRequests: ClassChangeRequest[];
  logo: string;
  classCovers: Record<string, string>;
}