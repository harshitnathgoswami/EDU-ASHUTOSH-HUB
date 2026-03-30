import React, { useEffect } from 'react';
import { useGlobal } from '../context/GlobalContext';

const SecurityOverlay: React.FC = () => {
  const { currentUser } = useGlobal();

  useEffect(() => {
    // Disable Context Menu (Right Click)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Disable Critical Key Combinations
    const handleKeyDown = (e: KeyboardEvent) => {
      const isCopy = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c';
      const isPaste = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v';
      const isCut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'x';
      const isSelectAll = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a';
      const isPrint = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p';
      const isSave = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's';
      const isDevTools = ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'i') || e.key === 'F12';

      if (
        e.key === 'PrintScreen' ||
        isCopy || isPaste || isCut || isSelectAll || isPrint || isSave || isDevTools
      ) {
        e.preventDefault();
        e.stopPropagation();
        alert("SECURITY ALERT: Copy, Paste, and Selection actions are strictly disabled to protect educational content on EDU ASHUTOSH HUB.");
      }
    };

    // Block Clipboard Actions via standard events
    const handleClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      alert("SECURITY VIOLATION: Clipboard operations (Copy/Cut/Paste) are blocked by the EDU ASHUTOSH HUB security policy.");
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('copy', handleClipboard);
    document.addEventListener('cut', handleClipboard);
    document.addEventListener('paste', handleClipboard);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('copy', handleClipboard);
      document.removeEventListener('cut', handleClipboard);
      document.removeEventListener('paste', handleClipboard);
    };
  }, []);

  if (!currentUser) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] opacity-[0.03] select-none overflow-hidden flex flex-wrap gap-20 p-10 rotate-[-15deg] scale-150">
      {Array.from({ length: 50 }).map((_, i) => (
        <div key={i} className="text-slate-900 font-black text-xl whitespace-nowrap">
          {currentUser.fullName} • {currentUser.email} • {new Date().toLocaleDateString()}
        </div>
      ))}
    </div>
  );
};

export default SecurityOverlay;
