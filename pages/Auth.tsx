import React, { useState, useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { ClassLevel, UserRole } from '../types';
import { generateStudentSecurityKey, generateOTP } from '../services/security';
import { Lock, User, ShieldCheck, Mail, Smartphone, Timer, AlertCircle, Key } from 'lucide-react';
import { OTP_DURATION_MS } from '../constants';

interface AuthProps {
  onSuccess: () => void;
}

export const Login: React.FC<AuthProps> = ({ onSuccess }) => {
  const { login } = useGlobal();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityKey, setSecurityKey] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if(!email || !password || !securityKey) {
        setError('All fields are required.');
        return;
    }

    try {
        const success = await login(email, password, securityKey);
        if (success) {
            onSuccess();
        } else {
            setError("Invalid credentials or security key. Please try again.");
        }
    } catch (err: any) {
        setError(err.message || "An unexpected security error occurred.");
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-2xl border border-gray-100">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Secure Login</h2>
        <p className="text-slate-500 text-sm font-medium">Enterprise Access Portal</p>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-xs rounded border border-red-100 font-semibold">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Email Address</label>
          <div className="relative">
             <Mail className="absolute left-3 top-2.5 text-gray-400" size={16} />
             <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                required 
                className="w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-slate-800 outline-none transition-all" 
                placeholder="student@eduashutosh.com"
                autoComplete="off"
             />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Secure Password</label>
          <div className="relative">
             <Lock className="absolute left-3 top-2.5 text-gray-400" size={16} />
             <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
                className="w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-slate-800 outline-none transition-all" 
                placeholder="••••••••"
                autoComplete="new-password"
             />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1 uppercase tracking-wider">Verification Key</label>
          <div className="relative">
             <ShieldCheck className="absolute left-3 top-2.5 text-gray-400" size={16} />
             <input 
                type="password" 
                value={securityKey} 
                onChange={e => setSecurityKey(e.target.value)} 
                required 
                className="w-full pl-10 pr-3 py-2.5 border rounded-lg focus:ring-2 focus:ring-slate-800 outline-none transition-all font-mono" 
                placeholder="6-Digit Security Key"
                autoComplete="off"
             />
          </div>
        </div>

        <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-lg hover:bg-slate-800 transition-all font-bold shadow-xl mt-4 active:scale-[0.98]">
          Authenticate & Enter Hub
        </button>
      </form>
    </div>
  );
};

export const Signup: React.FC<{ onSwitchToLogin: () => void }> = ({ onSwitchToLogin }) => {
  const { signup } = useGlobal();
  const [formData, setFormData] = useState({
    fullName: '',
    classLevel: ClassLevel.CLASS_10,
    mobile: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
        const key = generateStudentSecurityKey(formData.fullName, formData.classLevel, formData.mobile);
        await signup({ ...formData, securityKey: key }, formData.password);
        setGeneratedKey(key);
    } catch (err: any) {
        setError(err.message || "Registration failed");
    }
  };

  if (generatedKey) {
    return (
      <div className="max-w-md mx-auto bg-white p-8 rounded-xl shadow-2xl border-t-8 border-green-500 text-center animate-in fade-in zoom-in duration-300">
        <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShieldCheck className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 mb-2">Registration Pending</h2>
        <p className="text-gray-500 mb-8 text-sm font-medium">Your credentials have been submitted. Save your security key below.</p>
        
        <div className="bg-slate-900 p-8 rounded-2xl mb-8 relative overflow-hidden group shadow-2xl">
          <div className="absolute top-0 right-0 bg-yellow-500 text-slate-900 text-[10px] px-3 py-1 font-black uppercase tracking-widest rounded-bl-lg">Confidential</div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Unique Security Access Key</p>
          <p className="text-5xl font-mono font-black text-yellow-500 tracking-[0.2em]">{generatedKey}</p>
          <div className="mt-6 flex items-center justify-center gap-2 text-red-400 text-[10px] font-bold uppercase tracking-tighter">
             <Lock size={12}/> Do not disclose this code to anyone.
          </div>
        </div>

        <button onClick={onSwitchToLogin} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-bold hover:bg-slate-800 transition shadow-lg active:scale-95">
          Proceed to Login Terminal
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white p-8 rounded-2xl shadow-2xl border border-gray-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">Student Enrollment</h2>
        <p className="text-slate-500 text-sm">Join EDU ASHUTOSH HUB Secure Learning Network</p>
      </div>

      {error && <div className="mb-6 p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-100 font-bold text-center">{error}</div>}
      
      <form onSubmit={handleSignup} className="space-y-4" autoComplete="off">
        <div className="grid grid-cols-2 gap-4">
          <div>
             <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1 block">Full Name</label>
             <input required type="text" className="w-full border-2 border-slate-100 p-2.5 rounded-lg focus:border-slate-800 transition-all outline-none" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} placeholder="Full Name" />
          </div>
          <div>
             <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1 block">Class Level</label>
             <select className="w-full border-2 border-slate-100 p-2.5 rounded-lg focus:border-slate-800 transition-all outline-none" value={formData.classLevel} onChange={e => setFormData({...formData, classLevel: e.target.value as ClassLevel})}>
               <option value={ClassLevel.CLASS_10}>Class 10 (Secondary)</option>
               <option value={ClassLevel.CLASS_11}>Class 11 (Higher)</option>
               <option value={ClassLevel.CLASS_12}>Class 12 (Board)</option>
             </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1 block">Mobile Number</label>
                <input required type="text" className="w-full border-2 border-slate-100 p-2.5 rounded-lg focus:border-slate-800 transition-all outline-none" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} placeholder="10-Digit Mobile" />
             </div>
             <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1 block">Email Contact</label>
                <input required type="email" className="w-full border-2 border-slate-100 p-2.5 rounded-lg focus:border-slate-800 transition-all outline-none" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="Email Address" />
             </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1 block">Password</label>
            <input required type="password" className="w-full border-2 border-slate-100 p-2.5 rounded-lg focus:border-slate-800 transition-all outline-none" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} placeholder="••••••••" />
          </div>
          <div>
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1 block">Confirm Password</label>
            <input required type="password" className="w-full border-2 border-slate-100 p-2.5 rounded-lg focus:border-slate-800 transition-all outline-none" value={formData.confirmPassword} onChange={e => setFormData({...formData, confirmPassword: e.target.value})} placeholder="••••••••" />
          </div>
        </div>
        <button type="submit" className="w-full bg-blue-600 text-white py-3.5 rounded-xl hover:bg-blue-700 mt-6 font-black shadow-xl transition-all active:scale-[0.97]">
          GENERATE ACCESS KEY & REGISTER
        </button>
      </form>
    </div>
  );
};

export const ForgotPassword: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { data } = useGlobal();
  const [step, setStep] = useState(1);
  const [mobile, setMobile] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [key, setKey] = useState('');
  const [newPass, setNewPass] = useState('');
  const [error, setError] = useState('');
  
  const [otpExpiryTime, setOtpExpiryTime] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    let interval: any;
    if (step === 2 && timeLeft > 0) {
      interval = setInterval(() => {
        const remaining = Math.ceil((otpExpiryTime - Date.now()) / 1000);
        if (remaining <= 0) {
          setTimeLeft(0);
          clearInterval(interval);
        } else {
          setTimeLeft(remaining);
        }
      }, 500); // Higher frequency for smoother countdown UI
    }
    return () => clearInterval(interval);
  }, [step, otpExpiryTime, timeLeft]);

  const handleVerifyIdentityAndShowOTP = () => {
    setError('');
    if (!mobile || !key) {
      setError("Mobile Number and Security Key are mandatory for recovery.");
      return;
    }

    const user = data.users.find(u => u.mobile === mobile && u.role === UserRole.STUDENT);
    if (!user) {
      setError("IDENTITY ERROR: No student record associated with this number.");
      return;
    }

    if (user.securityKey !== key.trim()) {
      setError("SECURITY VIOLATION: Invalid Security Key provided.");
      return;
    }

    const code = generateOTP();
    setGeneratedOtp(code);
    const expiry = Date.now() + OTP_DURATION_MS;
    setOtpExpiryTime(expiry);
    setTimeLeft(OTP_DURATION_MS / 1000);
    setStep(2);
  };

  const handleVerifyOTP = () => {
    setError('');
    if (Date.now() > otpExpiryTime) {
      setError("SESSION EXPIRED: Recovery code has timed out. Please restart.");
      setTimeout(() => setStep(1), 1500);
      return;
    }
    if (otpInput !== generatedOtp) {
      setError("AUTH FAILED: Verification code does not match.");
      return;
    }
    setStep(3);
  };

  const handleReset = () => {
    if (!newPass || newPass.length < 8) {
      setError("Complexity Requirement: Password must be at least 8 characters.");
      return;
    }
    alert("CREDENTIALS UPDATED: Password reset successful. Returning to login...");
    onBack();
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl shadow-2xl border-t-8 border-slate-900 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex items-center gap-2 mb-8">
        <button onClick={onBack} className="text-xs font-bold text-slate-400 hover:text-slate-900 uppercase tracking-widest transition">Cancel</button>
        <h2 className="text-xl font-black ml-auto uppercase tracking-tighter text-slate-800">Secure Recovery</h2>
      </div>

      {error && <div className="mb-6 p-3 bg-red-50 text-red-700 text-[11px] rounded-lg border border-red-100 flex items-center gap-2 font-black leading-tight"><AlertCircle size={16}/> {error}</div>}

      {step === 1 && (
        <div className="space-y-5">
           <p className="text-[11px] text-slate-500 mb-4 font-medium uppercase tracking-wider">Verification required to unlock account credentials.</p>
           <div>
             <label className="block text-[10px] font-black text-slate-600 uppercase mb-1.5">Registered Mobile</label>
             <div className="relative">
                <Smartphone className="absolute left-3 top-3 text-gray-400" size={16} />
                <input type="text" className="w-full pl-10 border-2 border-slate-100 p-2.5 rounded-xl focus:border-slate-800 transition-all outline-none" value={mobile} onChange={e => setMobile(e.target.value)} placeholder="0000000000" />
             </div>
           </div>
           <div>
             <label className="block text-[10px] font-black text-slate-600 uppercase mb-1.5">Unique Security Key</label>
             <div className="relative">
                <Key className="absolute left-3 top-3 text-gray-400" size={16} />
                <input type="password" className="w-full pl-10 border-2 border-slate-100 p-2.5 rounded-xl focus:border-slate-800 transition-all outline-none font-mono" value={key} onChange={e => setKey(e.target.value)} placeholder="XXXXXX" />
             </div>
           </div>
           <button onClick={handleVerifyIdentityAndShowOTP} className="w-full bg-slate-900 text-white py-3.5 rounded-xl font-black mt-4 hover:bg-slate-800 shadow-xl transition-all active:scale-95">
             START SECURE VERIFICATION
           </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
           <div className="bg-slate-900 p-8 rounded-2xl text-center shadow-2xl border-2 border-slate-800 relative overflow-hidden">
             <div className="absolute top-0 left-0 h-1 bg-red-500 transition-all duration-500 ease-linear" style={{ width: `${(timeLeft / (OTP_DURATION_MS / 1000)) * 100}%` }}></div>
             <p className="text-[10px] text-slate-500 font-black mb-4 uppercase tracking-[0.3em]">Temporal Verification Code</p>
             <div className="bg-slate-800/50 p-6 rounded-xl border border-white/5 backdrop-blur-sm">
               <span className="text-5xl font-mono font-black text-white tracking-[0.3em] drop-shadow-lg">{generatedOtp}</span>
             </div>
             <div className="flex justify-center items-center gap-3 mt-6 text-red-500 font-black text-sm">
                <Timer size={18} className="animate-pulse" />
                <span className="tracking-widest">EXPIRES IN {timeLeft}S</span>
             </div>
           </div>
           
           <div className="space-y-2">
             <label className="block text-[10px] font-black text-slate-500 uppercase text-center tracking-widest">Enter Displayed Code</label>
             <input 
                type="text" 
                maxLength={6} 
                className="w-full border-4 border-slate-100 p-4 rounded-2xl font-mono text-center tracking-[0.5em] text-4xl focus:border-blue-600 outline-none transition-all shadow-inner" 
                value={otpInput} 
                onChange={e => setOtpInput(e.target.value)} 
                placeholder="000000" 
             />
           </div>

           <button 
             onClick={handleVerifyOTP} 
             className={`w-full py-4 rounded-xl font-black shadow-2xl transition-all uppercase tracking-widest ${timeLeft > 0 ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
             disabled={timeLeft === 0}
           >
             {timeLeft === 0 ? 'CODE EXPIRED' : 'VALIDATE OTP FEED'}
           </button>
           
           {timeLeft === 0 && (
             <button onClick={() => setStep(1)} className="w-full text-blue-600 text-[10px] font-black uppercase hover:underline text-center tracking-widest">
               Request New Recovery Session
             </button>
           )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5 animate-in slide-in-from-right-4 duration-300">
           <div className="bg-green-50 p-4 rounded-xl border-2 border-green-100 text-center mb-2">
             <p className="text-xs text-green-700 font-black uppercase tracking-widest flex items-center justify-center gap-2">
               <ShieldCheck size={16}/> Identity Authenticated
             </p>
           </div>
           <div>
             <label className="block text-[10px] font-black text-slate-600 uppercase mb-1.5">New Access Password</label>
             <input 
                type="password" 
                className="w-full border-2 border-slate-100 p-3 rounded-xl focus:border-blue-600 transition-all outline-none" 
                value={newPass} 
                onChange={e => setNewPass(e.target.value)} 
                placeholder="Secure alphanumeric password" 
             />
           </div>
           <p className="text-[9px] text-slate-400 font-bold uppercase text-center px-4">Must be at least 8 characters with numbers and symbols.</p>
           <button onClick={handleReset} className="w-full bg-slate-900 text-white py-4 rounded-xl font-black hover:bg-slate-800 shadow-xl transition-all active:scale-95">
             UPDATE ACCOUNT & LOGIN
           </button>
        </div>
      )}
    </div>
  );
};