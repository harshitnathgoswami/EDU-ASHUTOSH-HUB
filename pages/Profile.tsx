import React, { useState } from 'react';
import { useGlobal } from '../context/GlobalContext';
import { ClassLevel, UserRole } from '../types';
import { User, ShieldAlert } from 'lucide-react';

export const Profile: React.FC = () => {
  const { currentUser, requestClassChange, data } = useGlobal();
  const [newClass, setNewClass] = useState<ClassLevel>(ClassLevel.CLASS_10);
  const [key, setKey] = useState('');
  
  if (!currentUser) return null;

  const myRequests = data.classChangeRequests.filter(r => r.userId === currentUser.id);

  const handleSubmit = async () => {
    if (!key) return alert("Security Key Required");
    const success = await requestClassChange(newClass, key);
    if (success) {
      alert("Request Sent to Admin");
      setKey('');
    } else {
      alert("Invalid Security Key");
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-lg">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-20 h-20 bg-slate-200 rounded-full flex items-center justify-center text-slate-500">
           <User size={40} />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{currentUser.fullName}</h2>
          <p className="text-slate-500">{currentUser.email}</p>
          <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded mt-1">
             Current: Class {currentUser.classLevel}
          </span>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
           <ShieldAlert size={20} className="text-yellow-600" />
           Request Class Change
        </h3>
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 mb-6">
          <p className="text-sm text-yellow-800 mb-4">
             Changing your class requires Admin approval and verification via your Student Security Key.
          </p>
          <div className="space-y-3">
             <div>
               <label className="block text-xs font-bold mb-1">New Class</label>
               <select className="w-full border p-2 rounded bg-white" value={newClass} onChange={e => setNewClass(e.target.value as ClassLevel)}>
                 <option value={ClassLevel.CLASS_10}>Class 10</option>
                 <option value={ClassLevel.CLASS_11}>Class 11</option>
                 <option value={ClassLevel.CLASS_12}>Class 12</option>
               </select>
             </div>
             <div>
               <label className="block text-xs font-bold mb-1">Your Security Key</label>
               <input type="text" className="w-full border p-2 rounded" placeholder="XXXXXX" value={key} onChange={e => setKey(e.target.value)} />
             </div>
             <button onClick={handleSubmit} className="bg-slate-900 text-white px-4 py-2 rounded text-sm w-full">Submit Request</button>
          </div>
        </div>

        {myRequests.length > 0 && (
          <div>
            <h4 className="font-bold text-sm mb-2">Request History</h4>
            <div className="space-y-2">
               {myRequests.map(r => (
                 <div key={r.id} className="text-xs p-2 border rounded flex justify-between">
                    <span>Requested Class {r.newClass}</span>
                    <span className={`font-bold ${r.status === 'PENDING' ? 'text-yellow-600' : r.status === 'APPROVED' ? 'text-green-600' : 'text-red-600'}`}>
                      {r.status}
                    </span>
                 </div>
               ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};