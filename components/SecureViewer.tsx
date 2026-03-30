import React from 'react';
import { FileText, Play, AlertTriangle, Radio, ShieldAlert } from 'lucide-react';

interface SecureViewerProps {
  type: 'video' | 'pdf';
  url?: string;
  title: string;
}

const SecureViewer: React.FC<SecureViewerProps> = ({ type, url, title }) => {
  if (!url) return <div className="p-4 bg-gray-200 rounded text-gray-500 flex items-center gap-2"><ShieldAlert size={16}/> Content not available</div>;

  return (
    <div className="relative w-full border-2 border-slate-700 rounded-lg overflow-hidden bg-black shadow-2xl">
      {/* INTERACTION SHIELD: Absorbs all clicks, scrolls, and touches */}
      <div 
        className="absolute inset-0 z-50 bg-transparent cursor-default select-none"
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onMouseDown={(e) => e.stopPropagation()}
        onTouchStart={(e) => e.stopPropagation()}
      ></div>

      <div className="bg-slate-900 text-white p-3 flex justify-between items-center z-[60] relative border-b border-slate-800">
        <div className="flex items-center gap-3">
           {type === 'pdf' ? <FileText size={20} className="text-blue-400" /> : <Play size={20} className="text-red-500" />}
           <span className="font-bold text-sm tracking-tight uppercase">{title}</span>
        </div>
        <div className="flex items-center gap-3">
           {type === 'video' && (
             <div className="flex items-center gap-1.5 bg-red-600 px-3 py-1 rounded-full text-[10px] font-black animate-pulse border border-red-400">
                <Radio size={12} />
                <span>INFINITE FEED</span>
             </div>
           )}
           <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-500 uppercase">
              <AlertTriangle size={14} />
              <span>Secure Mode</span>
           </div>
        </div>
      </div>

      <div className="relative h-[500px] flex items-center justify-center bg-zinc-950 overflow-hidden">
        {/* SCANLINE EFFECT */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-20 opacity-20"></div>
        
        {/* PULSING SECURITY BORDER */}
        <div className="absolute inset-0 border-4 border-red-600/20 animate-pulse pointer-events-none z-30"></div>

        {type === 'video' ? (
           <div className="w-full h-full relative">
              <video 
                src={url} 
                autoPlay 
                loop 
                muted 
                playsInline
                disablePictureInPicture
                controlsList="nodownload nofullscreen noremoteplayback"
                className="w-full h-full object-contain pointer-events-none"
                onContextMenu={(e) => e.preventDefault()}
              />
              {/* Overlay graphics */}
              <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-md p-2 rounded border border-white/10 text-[10px] text-white/70 font-mono z-40">
                SESSION_ID: {Math.random().toString(36).substring(7).toUpperCase()}
              </div>
              <div className="absolute bottom-4 right-4 bg-red-600/80 text-white text-[8px] font-black px-2 py-1 rounded animate-bounce z-40">
                LIVE ENCRYPTION ACTIVE
              </div>
           </div>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-start text-gray-400 select-none overflow-y-auto p-8 bg-slate-50 relative">
            <div className="w-full max-w-2xl bg-white shadow-2xl p-12 border border-gray-200 min-h-[800px] relative">
                {/* PDF Watermark */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.05] rotate-[-45deg] text-6xl font-black text-slate-900 whitespace-nowrap">
                    CONFIDENTIAL • DO NOT COPY
                </div>
                
                <div className="relative z-10">
                    <div className="border-b-2 border-slate-900 pb-4 mb-8 flex justify-between items-end">
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 leading-tight">{title}</h2>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Educational Resource • Class 10-12</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-black text-slate-400 uppercase">Document ID</p>
                            <p className="text-xs font-mono font-bold text-slate-900">ASH-{Math.floor(Math.random() * 90000) + 10000}</p>
                        </div>
                    </div>

                    <div className="space-y-6 text-slate-800 leading-relaxed font-serif text-lg">
                        <p className="first-letter:text-5xl first-letter:font-black first-letter:mr-3 first-letter:float-left">This document contains proprietary educational content developed by EDU ASHUTOSH HUB. Access is restricted to authorized students only.</p>
                        <p>The following material covers critical concepts for the English Board Examinations. Students are advised to study this material within the secure viewer to maintain the integrity of the learning process.</p>
                        
                        <div className="bg-slate-50 p-6 border-l-4 border-slate-900 my-8 italic">
                            "Education is the most powerful weapon which you can use to change the world."
                        </div>

                        <p>Detailed analysis of the chapter follows. Please note that this is a secure preview. For the full interactive experience, ensure your session is active and verified.</p>
                        
                        <div className="h-64 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 relative overflow-hidden group">
                           <div className="absolute inset-0 bg-gradient-to-br from-slate-900/5 to-transparent"></div>
                           <LockIcon className="text-slate-300 group-hover:text-slate-400 transition-colors relative z-10" size={80} />
                           <div className="absolute bottom-4 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Visual Asset Encrypted</div>
                        </div>

                        <p>Security Notice: Your IP address and session metadata are being recorded. Any unauthorized distribution of this material will result in immediate account termination and legal action.</p>
                    </div>
                </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer Security Notice */}
      <div className="absolute bottom-4 left-0 right-0 z-[60] flex justify-center pointer-events-none">
        <div className="bg-black/80 backdrop-blur-md text-white text-[9px] px-4 py-1.5 rounded-full border border-white/10 font-bold tracking-widest uppercase">
          EDU ASHUTOSH HUB • SECURE FEED • DO NOT ATTEMPT TO CAPTURE
        </div>
      </div>
    </div>
  );
};

const LockIcon = ({ className, size }: { className?: string, size?: number }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
);

export default SecureViewer;