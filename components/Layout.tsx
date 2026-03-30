import React from 'react';
import { useGlobal } from '../context/GlobalContext';
import { UserRole } from '../types';
import { LogOut, User as UserIcon, Shield, BookOpen } from 'lucide-react';
import SecurityOverlay from './SecurityOverlay';

interface LayoutProps {
  children: React.ReactNode;
  onNavigate: (page: string) => void; // Simple navigation handler for prototype
  currentPage: string;
}

const Layout: React.FC<LayoutProps> = ({ children, onNavigate, currentPage }) => {
  const { currentUser, data, logout } = useGlobal();

  return (
    <div className="min-h-screen flex flex-col bg-gray-100 select-none relative overflow-hidden">
      <SecurityOverlay />
      
      {/* Navbar */}
      <header className="bg-slate-900 text-white shadow-lg z-50">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
             <img src={data.logo} alt="Logo" className="h-10 w-auto bg-white rounded p-1 object-contain" />
             <div>
               <h1 className="text-xl font-bold text-yellow-500 tracking-wider">EDU ASHUTOSH HUB</h1>
               <p className="text-xs text-slate-400">Secure Learning Platform</p>
             </div>
          </div>
          
          <div className="flex items-center gap-4">
            {currentUser ? (
              <>
                <div 
                  className={`flex items-center gap-2 px-3 py-1 rounded hover:bg-slate-800 cursor-pointer ${currentPage === 'profile' ? 'bg-slate-800 text-yellow-500' : ''}`}
                  onClick={() => onNavigate('profile')}
                >
                  <UserIcon size={18} />
                  <span className="text-sm font-medium">{currentUser.fullName}</span>
                </div>
                {currentUser.role === UserRole.ADMIN && (
                   <div 
                    className={`flex items-center gap-2 px-3 py-1 rounded hover:bg-slate-800 cursor-pointer ${currentPage === 'admin' ? 'bg-slate-800 text-yellow-500' : ''}`}
                    onClick={() => onNavigate('admin')}
                  >
                    <Shield size={18} />
                    <span className="text-sm font-medium">Admin</span>
                  </div>
                )}
                <button 
                  onClick={logout}
                  className="flex items-center gap-2 px-3 py-1 rounded bg-red-600 hover:bg-red-700 transition text-sm"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <span className="text-sm text-gray-400">Secure Environment Active</span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-6 z-10 relative">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-500 text-center py-4 text-xs z-50">
        &copy; {new Date().getFullYear()} EDU ASHUTOSH HUB. All Rights Reserved. Protected by Enterprise Security.
      </footer>
    </div>
  );
};

export default Layout;