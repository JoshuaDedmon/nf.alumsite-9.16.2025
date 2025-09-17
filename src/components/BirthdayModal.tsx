import React from 'react';
import { X } from 'lucide-react';
import { User } from '../types/database.types';
import { formatDateMD, sortByUpcomingBirthday, isBirthdayToday } from '../utils/dateUtils';

interface BirthdayModalProps {
  users: User[];
  onClose: () => void;
}

const BirthdayModal: React.FC<BirthdayModalProps> = ({ users, onClose }) => {
  // Sort users by upcoming birthdays
  const sortedUsers = [...users].sort(sortByUpcomingBirthday);
  
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 px-4 modal-animation">
      <div className="bg-slate-800 rounded-lg shadow-xl max-w-md w-full max-h-[80vh]">
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-white">Upcoming Birthdays</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="overflow-y-auto max-h-[60vh] custom-scrollbar">
          {sortedUsers.length === 0 ? (
            <div className="p-6 text-center text-slate-400">
              No birthday data available
            </div>
          ) : (
            <ul className="divide-y divide-slate-700">
              {sortedUsers.map(user => {
                const isToday = isBirthdayToday(user.birthday);
                
                return (
                  <li 
                    key={user.id} 
                    className={`p-4 hover:bg-slate-700/50 transition-colors ${
                      isToday ? 'bg-blue-900/20' : ''
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className={`font-medium ${isToday ? 'text-blue-300' : 'text-white'}`}>
                          {user.name}
                        </p>
                        <p className="text-slate-400 text-sm">{user.role}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm ${
                        isToday 
                          ? 'bg-blue-900/50 text-blue-200' 
                          : 'bg-slate-700 text-slate-300'
                      }`}>
                        {formatDateMD(user.birthday)}
                        {isToday && ' (Today!)'}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default BirthdayModal;