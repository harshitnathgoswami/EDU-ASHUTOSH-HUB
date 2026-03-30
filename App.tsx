import React, { useState } from 'react';
import { GlobalProvider, useGlobal } from './context/GlobalContext';
import { UserRole, Book, Chapter } from './types';
import Layout from './components/Layout';
import { Login, Signup, ForgotPassword } from './pages/Auth';
import { StudentHome, BookList, ChapterList, ContentPlayer } from './pages/StudentDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Profile } from './pages/Profile';

const AppContent: React.FC = () => {
  const { currentUser } = useGlobal();
  const [currentPage, setCurrentPage] = useState('home'); // Simple router state
  const [authMode, setAuthMode] = useState<'login' | 'signup' | 'forgot'>('login');
  
  // Specific view states
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<Chapter | null>(null);

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
    // Reset selections on nav
    if (page === 'home' || page === 'books') {
      setSelectedBook(null);
      setSelectedChapter(null);
    }
  };

  // If not logged in
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        {authMode === 'login' && (
          <div className="w-full max-w-md">
            <Login onSuccess={() => setCurrentPage('home')} />
            <div className="mt-4 text-center text-sm space-y-2">
               <button onClick={() => setAuthMode('signup')} className="text-blue-600 hover:underline block w-full">New Student? Signup Here</button>
               <button onClick={() => setAuthMode('forgot')} className="text-slate-500 hover:underline block w-full">Forgot Password?</button>
            </div>
          </div>
        )}
        {authMode === 'signup' && <Signup onSwitchToLogin={() => setAuthMode('login')} />}
        {authMode === 'forgot' && <ForgotPassword onBack={() => setAuthMode('login')} />}
      </div>
    );
  }

  // Router Logic
  const renderContent = () => {
    if (currentUser.role === UserRole.ADMIN) {
      if (currentPage === 'admin') return <AdminDashboard />;
      // Admins land on dashboard
      return <AdminDashboard />;
    }

    // Student Routes
    if (currentPage === 'profile') return <Profile />;
    
    // Learning Flow
    if (selectedChapter) {
      return <ContentPlayer chapter={selectedChapter} onBack={() => setSelectedChapter(null)} />;
    }
    if (selectedBook) {
      return <ChapterList book={selectedBook} onBack={() => setSelectedBook(null)} onSelectChapter={setSelectedChapter} />;
    }
    if (currentPage === 'books') {
      return <BookList onSelectBook={setSelectedBook} />;
    }

    return <StudentHome onNavigate={handleNavigate} />;
  };

  return (
    <Layout onNavigate={handleNavigate} currentPage={currentPage}>
      {renderContent()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <GlobalProvider>
      <AppContent />
    </GlobalProvider>
  );
};

export default App;