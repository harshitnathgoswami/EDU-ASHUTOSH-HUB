import React, { useState } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { Book, Chapter, ClassLevel } from '../types';
import SecureViewer from '../components/SecureViewer';
import { BookOpen, Video, FileText, ArrowLeft, Lock } from 'lucide-react';
import { PLACEHOLDER_IMG } from '../constants';

interface StudentProps {
  onNavigate: (page: string) => void;
}

export const StudentHome: React.FC<StudentProps> = ({ onNavigate }) => {
  const { data } = useGlobal();
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8">
      <div className="p-4 bg-white rounded-lg shadow-xl">
        <img src={data.logo} alt="Hub Logo" className="h-24 mx-auto mb-4" />
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome to EDU ASHUTOSH HUB</h1>
        <p className="max-w-xl text-slate-600 mx-auto">
          Experience the future of education with our enterprise-grade secure learning environment. 
          Access your exclusive English curriculum for Class 10, 11, and 12.
        </p>
      </div>
      <button 
        onClick={() => onNavigate('books')}
        className="bg-yellow-500 hover:bg-yellow-600 text-slate-900 font-bold py-3 px-8 rounded-full shadow-lg transform transition hover:scale-105"
      >
        Start Learning
      </button>
    </div>
  );
};

export const BookList: React.FC<{ onSelectBook: (b: Book) => void }> = ({ onSelectBook }) => {
  const { currentUser, getBooksByClass } = useGlobal();
  
  if (!currentUser?.classLevel) return <div>Class not assigned.</div>;

  const books = getBooksByClass(currentUser.classLevel);

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-2">My Books (Class {currentUser.classLevel})</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {books.map(book => (
          <div 
            key={book.id} 
            onClick={() => onSelectBook(book)}
            className="bg-white rounded-xl shadow-lg overflow-hidden cursor-pointer hover:shadow-2xl transition group border border-gray-100"
          >
            <div className="h-48 overflow-hidden relative">
               <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition z-10"></div>
               <img src={book.coverImage || PLACEHOLDER_IMG} alt={book.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
            </div>
            <div className="p-4">
              <h3 className="text-xl font-bold text-slate-900 mb-1">{book.name}</h3>
              <p className="text-sm text-slate-500">{book.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ChapterList: React.FC<{ book: Book, onBack: () => void, onSelectChapter: (c: Chapter) => void }> = ({ book, onBack, onSelectChapter }) => {
  const { getChaptersByBook } = useGlobal();
  const chapters = getChaptersByBook(book.id);

  return (
    <div>
      <button onClick={onBack} className="mb-4 flex items-center text-slate-600 hover:text-slate-900">
        <ArrowLeft size={16} className="mr-1" /> Back to Books
      </button>
      <div className="flex items-center gap-4 mb-6">
        <img src={book.coverImage || PLACEHOLDER_IMG} alt={book.name} className="w-16 h-24 object-cover rounded shadow" />
        <h2 className="text-2xl font-bold text-slate-800">{book.name} - Content</h2>
      </div>

      <div className="space-y-4">
        {chapters.length === 0 ? (
          <div className="text-center py-10 bg-white rounded shadow text-gray-400">No content uploaded by Admin yet.</div>
        ) : (
          chapters.map(chapter => (
            <div key={chapter.id} className="bg-white p-4 rounded-lg shadow-md border border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                   <Video size={20} />
                 </div>
                 <span className="font-semibold text-slate-800">{chapter.title}</span>
              </div>
              <button 
                onClick={() => onSelectChapter(chapter)}
                className="bg-slate-900 text-white px-4 py-2 rounded text-sm hover:bg-slate-800"
              >
                Open Resource
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export const ContentPlayer: React.FC<{ chapter: Chapter, onBack: () => void }> = ({ chapter, onBack }) => {
  const [viewMode, setViewMode] = useState<'video' | 'qa' | 'mcq'>('video');

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={onBack} className="mb-4 flex items-center text-slate-600 hover:text-slate-900">
        <ArrowLeft size={16} className="mr-1" /> Back to Chapters
      </button>
      
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden mb-6">
         <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
            <h2 className="text-lg font-bold">{chapter.title}</h2>
            <div className="flex gap-2">
              <button 
                onClick={() => setViewMode('video')}
                className={`px-3 py-1 rounded text-xs flex items-center gap-1 ${viewMode === 'video' ? 'bg-yellow-500 text-slate-900' : 'bg-slate-700'}`}
              >
                <Video size={14} /> Video
              </button>
              <button 
                onClick={() => setViewMode('qa')}
                className={`px-3 py-1 rounded text-xs flex items-center gap-1 ${viewMode === 'qa' ? 'bg-yellow-500 text-slate-900' : 'bg-slate-700'}`}
              >
                <FileText size={14} /> Q&A PDF
              </button>
              <button 
                onClick={() => setViewMode('mcq')}
                className={`px-3 py-1 rounded text-xs flex items-center gap-1 ${viewMode === 'mcq' ? 'bg-yellow-500 text-slate-900' : 'bg-slate-700'}`}
              >
                <FileText size={14} /> MCQ PDF
              </button>
            </div>
         </div>
         
         <div className="p-4 bg-black min-h-[400px]">
            {viewMode === 'video' && <SecureViewer type="video" url={chapter.videoUrl} title={`Video: ${chapter.title}`} />}
            {viewMode === 'qa' && <SecureViewer type="pdf" url={chapter.qaPdfUrl} title={`Q&A: ${chapter.title}`} />}
            {viewMode === 'mcq' && <SecureViewer type="pdf" url={chapter.mcqPdfUrl} title={`MCQ: ${chapter.title}`} />}
         </div>
         <div className="p-3 bg-red-50 text-red-600 text-xs text-center border-t border-red-100 flex justify-center items-center gap-2">
            <Lock size={12} />
            Restricted Content: No Downloads, Screenshots, or Screen Recording allowed.
         </div>
      </div>
    </div>
  );
};