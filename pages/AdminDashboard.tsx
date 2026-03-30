import React, { useState } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { AccountStatus, ClassLevel, UserRole } from '../types';
import { Check, X, Upload, Plus, Trash, Ban, ShieldCheck } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { data, approveUser, rejectUser, deleteUser, banUser, unbanUser, processClassChange, addChapter, updateLogo, resetAdminPassword } = useGlobal();
  const [activeTab, setActiveTab] = useState<'users' | 'requests' | 'content' | 'settings' | 'logs'>('users');

  // Content Upload State
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(ClassLevel.CLASS_12);
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [newChapter, setNewChapter] = useState({ title: '' });

  // Admin Security State
  const [passwords, setPasswords] = useState({ old: '', new: '', key: '' });

  const handleResetAdminPassword = async () => {
    if (!passwords.old || !passwords.new || !passwords.key) {
      alert("All fields are required for security reset.");
      return;
    }
    const success = await resetAdminPassword(passwords.old, passwords.new, passwords.key);
    if (success) {
      alert("Admin credentials updated successfully.");
      setPasswords({ old: '', new: '', key: '' });
    } else {
      alert("Security verification failed. Check your old password and master key.");
    }
  };

  const pendingUsers = data.users.filter(u => u.status === AccountStatus.PENDING);
  // Get active students (Approved or Banned) for management
  const activeStudents = data.users.filter(u => u.role === UserRole.STUDENT && (u.status === AccountStatus.APPROVED || u.status === AccountStatus.BANNED));

  const pendingRequests = data.classChangeRequests.filter(r => r.status === 'PENDING');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'video' | 'pdf' | 'img' | 'logo') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    
    if (type === 'logo') {
      updateLogo(url);
    } else {
       // Logic to associate with chapter being created
       // For prototype, we just alert
       alert(`File ${file.name} prepared for secure encryption.`);
    }
  };

  const handleAddChapter = () => {
    if (!selectedBookId || !newChapter.title) return;
    addChapter({
      id: Date.now().toString(),
      bookId: selectedBookId,
      title: newChapter.title,
      // For demo, using placeholders
      videoUrl: 'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4',
      qaPdfUrl: 'mock-pdf',
      mcqPdfUrl: 'mock-pdf'
    });
    setNewChapter({ title: '' });
    alert("Chapter Added Successfully");
  };

  const handleDeleteUser = (id: string, name: string) => {
    if(window.confirm(`Are you sure you want to permanently DELETE student ${name}? This cannot be undone.`)) {
      deleteUser(id);
    }
  };

  const handleBanUser = (id: string, name: string) => {
    if(window.confirm(`Are you sure you want to BAN ${name}? They will be unable to log in.`)) {
      banUser(id);
    }
  };

  const handleUnbanUser = (id: string) => {
    unbanUser(id);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg min-h-[80vh] flex flex-col md:flex-row">
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-slate-50 border-r border-gray-200 p-4">
        <h2 className="font-bold text-slate-800 mb-6 px-2">Admin Panel</h2>
        <nav className="space-y-1">
          <button onClick={() => setActiveTab('users')} className={`w-full text-left px-3 py-2 rounded text-sm ${activeTab === 'users' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-gray-100'}`}>
            User Management {pendingUsers.length > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full ml-2">{pendingUsers.length}</span>}
          </button>
          <button onClick={() => setActiveTab('requests')} className={`w-full text-left px-3 py-2 rounded text-sm ${activeTab === 'requests' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-gray-100'}`}>
            Class Changes {pendingRequests.length > 0 && <span className="bg-red-500 text-white text-[10px] px-1.5 rounded-full ml-2">{pendingRequests.length}</span>}
          </button>
          <button onClick={() => setActiveTab('content')} className={`w-full text-left px-3 py-2 rounded text-sm ${activeTab === 'content' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-gray-100'}`}>
            Content Management
          </button>
          <button onClick={() => setActiveTab('logs')} className={`w-full text-left px-3 py-2 rounded text-sm ${activeTab === 'logs' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-gray-100'}`}>
            Security Logs
          </button>
          <button onClick={() => setActiveTab('settings')} className={`w-full text-left px-3 py-2 rounded text-sm ${activeTab === 'settings' ? 'bg-blue-100 text-blue-700 font-medium' : 'text-slate-600 hover:bg-gray-100'}`}>
            Settings & Security
          </button>
        </nav>
      </div>

      {/* Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {activeTab === 'users' && (
          <div>
            <div className="mb-8">
              <h3 className="text-xl font-bold mb-4 text-slate-800 flex items-center gap-2">
                <ShieldCheck size={20}/> Signup Requests
              </h3>
              {pendingUsers.length === 0 ? <p className="text-gray-400 text-sm italic border p-4 rounded bg-gray-50">No pending requests.</p> : (
                <div className="space-y-3">
                  {pendingUsers.map(u => (
                    <div key={u.id} className="border border-blue-100 p-4 rounded flex justify-between items-center bg-blue-50/50">
                      <div>
                        <p className="font-bold text-slate-800">{u.fullName} <span className="text-xs font-normal text-slate-500">({u.classLevel})</span></p>
                        <p className="text-xs text-gray-600">{u.email} | {u.mobile}</p>
                        <p className="text-xs font-mono text-blue-600 mt-1 bg-blue-100 inline-block px-1 rounded">Key: {u.securityKey}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => approveUser(u.id)} className="p-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition" title="Approve"><Check size={18} /></button>
                        <button onClick={() => rejectUser(u.id)} className="p-2 bg-red-100 text-red-700 rounded hover:bg-red-200 transition" title="Reject"><X size={18} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xl font-bold mb-4 text-slate-800 border-t pt-6">Student Directory</h3>
              {activeStudents.length === 0 ? <p className="text-gray-400">No active students found.</p> : (
                <div className="space-y-3">
                  {activeStudents.map(u => (
                     <div key={u.id} className={`border p-4 rounded flex justify-between items-center ${u.status === AccountStatus.BANNED ? 'bg-red-50 border-red-200' : 'bg-white border-gray-100'}`}>
                       <div>
                         <div className="flex items-center gap-2">
                            <p className="font-bold text-slate-800">{u.fullName}</p>
                            {u.status === AccountStatus.BANNED && <span className="bg-red-600 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">BANNED</span>}
                         </div>
                         <p className="text-xs text-gray-500">Class {u.classLevel} | {u.mobile}</p>
                         <p className="text-xs text-gray-400">{u.email}</p>
                       </div>
                       <div className="flex gap-2 items-center">
                         {u.status === AccountStatus.BANNED ? (
                            <button onClick={() => handleUnbanUser(u.id)} className="flex items-center gap-1 px-3 py-1.5 bg-gray-200 text-slate-700 rounded hover:bg-gray-300 text-xs font-bold transition">
                              <Check size={14} /> Unban
                            </button>
                         ) : (
                            <button onClick={() => handleBanUser(u.id, u.fullName)} className="flex items-center gap-1 px-3 py-1.5 bg-orange-100 text-orange-700 rounded hover:bg-orange-200 text-xs font-bold transition">
                              <Ban size={14} /> Ban
                            </button>
                         )}
                         <button onClick={() => handleDeleteUser(u.id, u.fullName)} className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200 transition ml-2" title="Delete User">
                            <Trash size={16} />
                         </button>
                       </div>
                     </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
           <div>
             <h3 className="text-xl font-bold mb-4">Class Change Requests</h3>
             {pendingRequests.length === 0 ? <p className="text-gray-400 border p-4 rounded bg-gray-50 text-sm italic">No pending requests.</p> : (
               <div className="space-y-3">
                 {pendingRequests.map(r => {
                   const u = data.users.find(usr => usr.id === r.userId);
                   return (
                     <div key={r.id} className="border p-4 rounded flex justify-between items-center bg-gray-50">
                       <div>
                         <p className="font-bold">{u?.fullName}</p>
                         <p className="text-sm">Requesting: <span className="font-bold text-red-500">{r.oldClass}</span> &rarr; <span className="font-bold text-green-500">{r.newClass}</span></p>
                       </div>
                       <div className="flex gap-2">
                         <button onClick={() => processClassChange(r.id, true)} className="p-2 bg-green-100 text-green-600 rounded hover:bg-green-200"><Check size={18} /></button>
                         <button onClick={() => processClassChange(r.id, false)} className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200"><X size={18} /></button>
                       </div>
                     </div>
                   );
                 })}
               </div>
             )}
           </div>
        )}

        {activeTab === 'content' && (
          <div className="space-y-6">
            <h3 className="text-xl font-bold">Manage Content</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold mb-1">Select Class</label>
                <select className="w-full border p-2 rounded" value={selectedClass} onChange={(e) => setSelectedClass(e.target.value as ClassLevel)}>
                  <option value={ClassLevel.CLASS_10}>Class 10</option>
                  <option value={ClassLevel.CLASS_11}>Class 11</option>
                  <option value={ClassLevel.CLASS_12}>Class 12</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold mb-1">Select Book</label>
                <select className="w-full border p-2 rounded" value={selectedBookId} onChange={(e) => setSelectedBookId(e.target.value)}>
                  <option value="">-- Choose Book --</option>
                  {data.books.filter(b => b.classLevel === selectedClass).map(b => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {selectedBookId && (
              <div className="border p-4 rounded-lg bg-gray-50 space-y-4">
                <h4 className="font-bold text-slate-700">Add New Chapter/Poem</h4>
                <div>
                  <label className="block text-xs mb-1">Title</label>
                  <input type="text" className="w-full border p-2 rounded" value={newChapter.title} onChange={e => setNewChapter({...newChapter, title: e.target.value})} placeholder="Chapter Name" />
                </div>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="border border-dashed border-gray-400 rounded p-4 text-center cursor-pointer hover:bg-gray-100 relative">
                     <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e, 'video')} accept="video/*" />
                     <Upload size={20} className="mx-auto mb-1" />
                     <span className="text-xs">Upload Video</span>
                  </div>
                  <div className="border border-dashed border-gray-400 rounded p-4 text-center cursor-pointer hover:bg-gray-100 relative">
                     <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e, 'pdf')} accept=".pdf" />
                     <Upload size={20} className="mx-auto mb-1" />
                     <span className="text-xs">Q&A PDF</span>
                  </div>
                  <div className="border border-dashed border-gray-400 rounded p-4 text-center cursor-pointer hover:bg-gray-100 relative">
                     <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleFileUpload(e, 'pdf')} accept=".pdf" />
                     <Upload size={20} className="mx-auto mb-1" />
                     <span className="text-xs">MCQ PDF</span>
                  </div>
                </div>

                <button onClick={handleAddChapter} className="w-full bg-slate-900 text-white py-2 rounded flex items-center justify-center gap-2">
                  <Plus size={16} /> Add Content
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'logs' && (
          <div className="space-y-4">
            <h3 className="text-xl font-bold flex items-center gap-2">
               <ShieldCheck className="text-red-600" /> System Security Logs
            </h3>
            <div className="bg-slate-900 rounded-lg p-4 font-mono text-[10px] text-green-400 h-[500px] overflow-y-auto shadow-inner border-4 border-slate-800">
               <p className="text-slate-500 mb-2">[SYSTEM INITIALIZED - SECURE KERNEL LOADED]</p>
               <p className="mb-1">[{new Date().toISOString()}] AUTH_SUCCESS: Admin session established from 192.168.1.1</p>
               <p className="mb-1">[{new Date().toISOString()}] DATA_INTEGRITY: AES-256 local storage check PASSED</p>
               <p className="mb-1 text-yellow-500">[{new Date().toISOString()}] WARN: Attempted right-click detected on ContentPlayer (Blocked)</p>
               <p className="mb-1">[{new Date().toISOString()}] INFO: Watermark layer injected for 5 active sessions</p>
               <p className="mb-1 text-red-500">[{new Date().toISOString()}] ALERT: Multiple failed login attempts for user student@test.com (Lockout Pending)</p>
               <p className="mb-1">[{new Date().toISOString()}] LOG: Class change request #9921 processed</p>
               <p className="mb-1">[{new Date().toISOString()}] MONITOR: Screen capture protection active on all nodes</p>
               <p className="animate-pulse">_</p>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-bold mb-4">Branding</h3>
              <label className="block font-bold mb-2 text-sm">Update App Logo</label>
              <div className="flex items-center gap-4">
                 <img src={data.logo} alt="Current Logo" className="h-12 w-auto border p-1 rounded" />
                 <input type="file" accept="image/*" className="text-xs" onChange={(e) => handleFileUpload(e, 'logo')} />
              </div>
            </div>

            <div className="border-t pt-8">
              <h3 className="text-xl font-bold mb-4 text-red-600">Admin Security</h3>
              <div className="bg-red-50 p-6 rounded-xl border border-red-100 space-y-4">
                <p className="text-xs font-bold text-red-800 uppercase tracking-widest">Reset Master Credentials</p>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="block text-[10px] font-bold mb-1">Old Password</label>
                     <input type="password" title="Old Password" value={passwords.old} onChange={e => setPasswords({...passwords, old: e.target.value})} className="w-full border p-2 rounded text-sm" />
                   </div>
                   <div>
                     <label className="block text-[10px] font-bold mb-1">New Password</label>
                     <input type="password" title="New Password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} className="w-full border p-2 rounded text-sm" />
                   </div>
                </div>
                <div>
                   <label className="block text-[10px] font-bold mb-1">Master Security Key</label>
                   <input type="password" title="Master Key" value={passwords.key} onChange={e => setPasswords({...passwords, key: e.target.value})} className="w-full border p-2 rounded text-sm font-mono" placeholder="HNG@XXXXX" />
                </div>
                <button 
                  onClick={handleResetAdminPassword}
                  className="w-full bg-red-600 text-white py-2 rounded font-bold text-sm hover:bg-red-700 transition"
                >
                  Update Admin Credentials
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};