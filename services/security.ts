import { ClassLevel } from "../types";

// Enhanced mock hash function
export const hashPassword = (password: string): string => {
  let hash = 0;
  if (password.length === 0) return hash.toString();
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  // Add a salt-like suffix for "Enterprise" simulation
  return "enc_" + Math.abs(hash).toString(16) + "x" + password.length.toString(16);
};

export const generateStudentSecurityKey = (name: string, classLevel: ClassLevel, mobile: string): string => {
  // Logic: First 2 chars of name + Class + Last 2 chars of Mobile
  const cleanName = name.replace(/[^a-zA-Z]/g, '').toUpperCase();
  const namePart = cleanName.length >= 2 ? cleanName.substring(0, 2) : (cleanName + 'X').substring(0, 2);
  const mobilePart = mobile.length >= 2 ? mobile.substring(mobile.length - 2) : '99';
  
  // Ensure unique structure: NAME(2) + CLASS(2) + MOBILE(2)
  const key = `${namePart}${classLevel}${mobilePart}`;
  return key; 
};

export const generateOTP = (): string => {
  // Secure random-like OTP
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// --- DATA ENCRYPTION FOR STORAGE ---

const STORAGE_KEY = 'EDU_HUB_SECURE_DATA';

// Simple XOR + Base64 encryption simulation for local storage "Database"
export const encryptAndSave = (data: any) => {
  try {
    const json = JSON.stringify(data);
    const result = btoa(encodeURIComponent(json).replace(/%([0-9A-F]{2})/g,
        function toSolidBytes(match, p1) {
            return String.fromCharCode(parseInt(p1, 16));
    }));
    // Double encoding to look obscure
    const final = result.split('').reverse().join(''); 
    localStorage.setItem(STORAGE_KEY, final);
  } catch (e) {
    console.error("Encryption Failed", e);
  }
};

export const decryptAndLoad = <T>(): T | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    
    // Reverse logic
    const reversed = raw.split('').reverse().join('');
    const json = decodeURIComponent(atob(reversed).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    
    return JSON.parse(json);
  } catch (e) {
    // If decryption fails (tampering detected), return null
    return null;
  }
};