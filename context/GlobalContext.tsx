import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, AppData, UserRole, ClassLevel, AccountStatus, Chapter, Book, ClassChangeRequest } from '../types';
import { ADMIN_CREDENTIALS, INITIAL_BOOKS, PLACEHOLDER_LOGO, MAX_LOGIN_ATTEMPTS, LOCKOUT_DURATION_MS } from '../constants';
import { hashPassword, decryptAndLoad, encryptAndSave } from '../services/security';

interface GlobalContextType {
  currentUser: User | null;
  data: AppData;
  login: (email: string, password: string, securityKey: string) => Promise<boolean>;
  signup: (user: Partial<User>, passwordRaw: string) => Promise<string>;
  logout: () => void;
  // Admin Actions
  approveUser: (userId: string) => void;
  rejectUser: (userId: string) => void;
  deleteUser: (userId: string) => void;
  banUser: (userId: string) => void;
  unbanUser: (userId: string) => void;
  requestClassChange: (newClass: ClassLevel, key: string) => Promise<boolean>;
  processClassChange: (requestId: string, approved: boolean) => void;
  addChapter: (chapter: Chapter) => void;
  updateLogo: (url: string) => void;
  resetAdminPassword: (oldP: string, newP: string, key: string) => Promise<boolean>;
  // Data Access
  getBooksByClass: (level: ClassLevel) => Book[];
  getChaptersByBook: (bookId: string) => Chapter[];
}

const GlobalContext = createContext<GlobalContextType | undefined>(undefined);

// Initial Admin User Template
const getAdminUser = (): User => ({
  id: 'admin-001',
  fullName: 'Administrator',
  email: ADMIN_CREDENTIALS.EMAIL,
  mobile: '0000000000',
  passwordHash: hashPassword(ADMIN_CREDENTIALS.PASSWORD_RAW),
  role: UserRole.ADMIN,
  status: AccountStatus.APPROVED,
  securityKey: ADMIN_CREDENTIALS.SECURITY_KEY,
  failedLoginAttempts: 0,
  lockoutUntil: undefined
});

export const GlobalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Initialize from encrypted storage or default
  const [data, setData] = useState<AppData>(() => {
    const loaded = decryptAndLoad<AppData>();
    if (loaded && loaded.users) {
      // Ensure admin exists even if data is loaded (integrity check)
      const adminExists = loaded.users.find(u => u.role === UserRole.ADMIN);
      if (!adminExists) {
        loaded.users.push(getAdminUser());
      }
      return loaded;
    }
    return {
      users: [getAdminUser()],
      books: INITIAL_BOOKS,
      chapters: [],
      classChangeRequests: [],
      logo: PLACEHOLDER_LOGO,
      classCovers: {}
    };
  });

  // Save to encrypted storage whenever data changes
  useEffect(() => {
    encryptAndSave(data);
  }, [data]);

  const login = async (email: string, password: string, securityKey: string): Promise<boolean> => {
    // 1. Find User
    const user = data.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      console.warn("Security Alert: Login attempt with unknown email");
      // Don't reveal email existence explicitly, but for strict app logic we return generic error or false.
      // However, if user doesn't exist, we can't lock them.
      return false;
    }

    // 2. CHECK LOCKOUT STATUS
    if (user.lockoutUntil) {
      const lockoutTime = new Date(user.lockoutUntil).getTime();
      const now = Date.now();
      
      if (now < lockoutTime) {
        const remainingMs = lockoutTime - now;
        const remainingHours = Math.ceil(remainingMs / (1000 * 60 * 60));
        const remainingMinutes = Math.ceil(remainingMs / (1000 * 60));
        
        let timeMsg = `${remainingHours} hours`;
        if (remainingHours <= 1) timeMsg = `${remainingMinutes} minutes`;
        
        throw new Error(`ACCOUNT LOCKED due to repeated failed attempts. Try again in ${timeMsg}.`);
      } else {
        // Lockout expired, but we don't reset until a successful login, or we can reset here.
        // Let's allow attempt to proceed.
      }
    }
    
    // 3. Verify Credentials
    const isPasswordValid = user.passwordHash === hashPassword(password);
    // Trim input to avoid whitespace errors
    const isKeyValid = securityKey && user.securityKey === securityKey.trim();

    // HANDLE FAILED ATTEMPT
    if (!isPasswordValid || !isKeyValid) {
       console.warn("Security Alert: Invalid Credentials");
       
       const currentAttempts = (user.failedLoginAttempts || 0) + 1;
       let newLockout: string | undefined = undefined;
       
       if (currentAttempts >= MAX_LOGIN_ATTEMPTS) {
         newLockout = new Date(Date.now() + LOCKOUT_DURATION_MS).toISOString();
       }

       // Update User State with Failure Count
       setData(prev => ({
         ...prev,
         users: prev.users.map(u => u.id === user.id ? {
           ...u,
           failedLoginAttempts: currentAttempts,
           lockoutUntil: newLockout || undefined // ensure we don't accidentally clear an existing future lockout if logic changes
         } : u)
       }));

       if (newLockout) {
         throw new Error(`SECURITY ALERT: Maximum login attempts exceeded. Account locked for 24 hours.`);
       } else {
         const remaining = MAX_LOGIN_ATTEMPTS - currentAttempts;
         throw new Error(`Invalid credentials. ${remaining} attempt(s) remaining before account lockout.`);
       }
    }

    // 4. Status Check (Only for students)
    if (user.role === UserRole.STUDENT) {
      if (user.status === AccountStatus.BANNED) {
        throw new Error("SECURITY NOTICE: Your account has been BANNED by Admin due to policy violations.");
      }
      if (user.status === AccountStatus.REJECTED) {
        throw new Error("Your account application was rejected.");
      }
      if (user.status !== AccountStatus.APPROVED) {
        throw new Error("Your account is currently PENDING Admin approval. Please wait for activation.");
      }
    }

    // 5. Successful Login
    // Reset counters
    const updatedUser = { ...user, failedLoginAttempts: 0, lockoutUntil: undefined };
    
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === user.id ? updatedUser : u)
    }));

    setCurrentUser(updatedUser);
    return true;
  };

  const signup = async (userData: Partial<User>, passwordRaw: string): Promise<string> => {
    const key = userData.securityKey!; 
    
    // Check if email already exists
    if (data.users.some(u => u.email === userData.email)) {
      throw new Error("Email already registered");
    }

    const newUser: User = {
      id: Date.now().toString(),
      fullName: userData.fullName!,
      email: userData.email!,
      mobile: userData.mobile!,
      role: UserRole.STUDENT,
      classLevel: userData.classLevel,
      status: AccountStatus.PENDING,
      securityKey: key,
      passwordHash: hashPassword(passwordRaw),
      failedLoginAttempts: 0
    };

    setData(prev => ({
      ...prev,
      users: [...prev.users, newUser]
    }));

    return key;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  // --- Admin Actions ---

  const approveUser = (userId: string) => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, status: AccountStatus.APPROVED } : u)
    }));
  };

  const rejectUser = (userId: string) => {
     setData(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
  };

  const deleteUser = (userId: string) => {
    setData(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== userId)
    }));
  };

  const banUser = (userId: string) => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, status: AccountStatus.BANNED } : u)
    }));
  };

  const unbanUser = (userId: string) => {
    setData(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === userId ? { ...u, status: AccountStatus.APPROVED } : u)
    }));
  };

  const requestClassChange = async (newClass: ClassLevel, key: string): Promise<boolean> => {
    if (!currentUser || currentUser.securityKey !== key) return false;
    
    const request: ClassChangeRequest = {
      id: Date.now().toString(),
      userId: currentUser.id,
      oldClass: currentUser.classLevel!,
      newClass,
      status: 'PENDING',
      requestDate: new Date().toISOString()
    };

    setData(prev => ({
      ...prev,
      classChangeRequests: [...prev.classChangeRequests, request]
    }));
    return true;
  };

  const processClassChange = (requestId: string, approved: boolean) => {
    setData(prev => {
      const req = prev.classChangeRequests.find(r => r.id === requestId);
      if (!req) return prev;

      let updatedUsers = prev.users;
      if (approved) {
        updatedUsers = prev.users.map(u => 
          u.id === req.userId ? { ...u, classLevel: req.newClass } : u
        );
        // Live update if current user
        if (currentUser && currentUser.id === req.userId) {
          setCurrentUser(prevUser => prevUser ? { ...prevUser, classLevel: req.newClass } : null);
        }
      }

      return {
        ...prev,
        users: updatedUsers,
        classChangeRequests: prev.classChangeRequests.map(r => 
          r.id === requestId ? { ...r, status: approved ? 'APPROVED' : 'REJECTED' } : r
        )
      };
    });
  };

  const addChapter = (chapter: Chapter) => {
    setData(prev => ({
      ...prev,
      chapters: [...prev.chapters, chapter]
    }));
  };

  const updateLogo = (url: string) => {
    setData(prev => ({ ...prev, logo: url }));
  };

  const resetAdminPassword = async (oldP: string, newP: string, key: string): Promise<boolean> => {
    if (!currentUser || currentUser.role !== UserRole.ADMIN) return false;
    if (key !== ADMIN_CREDENTIALS.SECURITY_KEY) return false;
    if (hashPassword(oldP) !== currentUser.passwordHash) return false;

    const newHash = hashPassword(newP);
    
    setCurrentUser(u => u ? ({ ...u, passwordHash: newHash }) : null);
    setData(prev => ({
       ...prev,
       users: prev.users.map(u => u.id === currentUser.id ? { ...u, passwordHash: newHash } : u)
    }));
    return true;
  };

  const getBooksByClass = (level: ClassLevel) => data.books.filter(b => b.classLevel === level);
  const getChaptersByBook = (bookId: string) => data.chapters.filter(c => c.bookId === bookId);

  return (
    <GlobalContext.Provider value={{
      currentUser,
      data,
      login,
      signup,
      logout,
      approveUser,
      rejectUser,
      deleteUser,
      banUser,
      unbanUser,
      requestClassChange,
      processClassChange,
      addChapter,
      updateLogo,
      resetAdminPassword,
      getBooksByClass,
      getChaptersByBook
    }}>
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (!context) throw new Error("useGlobal must be used within GlobalProvider");
  return context;
};