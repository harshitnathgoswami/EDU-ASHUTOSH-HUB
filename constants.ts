
import { ClassLevel, Book } from './types';

export const ADMIN_CREDENTIALS = {
  EMAIL: 'harshitnathgoswami@eduashutoshhub.com',
  // In a real app, this would be hashed on the server. 
  // For client-side checking, we'll store the raw expected input here but hash it before comparison logic.
  PASSWORD_RAW: '01309095120@', 
  SECURITY_KEY: 'HNG@10603'
};

// Security Policy
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 24 * 60 * 60 * 1000; // 24 Hours in Milliseconds
export const OTP_DURATION_MS = 30000; // 30 Seconds

export const INITIAL_BOOKS: Book[] = [
  // Class 12
  { id: 'b12-1', name: 'Flamingo', classLevel: ClassLevel.CLASS_12, description: 'Textbook for Class 12' },
  { id: 'b12-2', name: 'Vistas', classLevel: ClassLevel.CLASS_12, description: 'Supplementary Reader' },
  { id: 'b12-3', name: 'Poetry', classLevel: ClassLevel.CLASS_12, description: 'Collection of Poems' },
  // Class 11
  { id: 'b11-1', name: 'Hornbill', classLevel: ClassLevel.CLASS_11, description: 'Textbook for Class 11' },
  { id: 'b11-2', name: 'Snapshots', classLevel: ClassLevel.CLASS_11, description: 'Supplementary Reader' },
  { id: 'b11-3', name: 'Poetry', classLevel: ClassLevel.CLASS_11, description: 'Collection of Poems' },
  // Class 10
  { id: 'b10-1', name: 'First Flight', classLevel: ClassLevel.CLASS_10, description: 'Textbook for Class 10' },
  { id: 'b10-2', name: 'Footprints Without Feet', classLevel: ClassLevel.CLASS_10, description: 'Supplementary Reader' },
  { id: 'b10-3', name: 'Poetry', classLevel: ClassLevel.CLASS_10, description: 'Collection of Poems' },
];

export const PLACEHOLDER_IMG = "https://picsum.photos/300/400";
export const PLACEHOLDER_LOGO = "https://picsum.photos/200/80";
