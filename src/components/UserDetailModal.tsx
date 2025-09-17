import React from 'react';
import { X, Mail, MapPin, Gift, Briefcase } from 'lucide-react';
import { User } from '../types/database.types';
import { formatDateMD } from '../utils/dateUtils';

interface UserDetailModalProps {
  user: User;
  onClose: () => void;
}

const UserDetailModal: React.FC<UserDetailModalProps> = ({ user, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 px-4 modal-animation">
      <div className="bg-slate-800 rounded-lg shadow-xl max-w-md w-full">
        <div className="flex justify-between items-center p-4 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-white">{user.name}</h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="flex items-start">
            <div className="bg-blue-600 rounded-full p-2 mr-3">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Email</p>
              <p className="text-white">{user.email}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-green-600 rounded-full p-2 mr-3">
              <MapPin className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Location</p>
              <p className="text-white">{user.city}, {user.state}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-purple-600 rounded-full p-2 mr-3">
              <Gift className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Birthday</p>
              <p className="text-white">{formatDateMD(user.birthday)}</p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-yellow-600 rounded-full p-2 mr-3">
              <Briefcase className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Role</p>
              <p className="text-white">{user.role}</p>
            </div>
          </div>
        </div>
        
        <div className="flex justify-end p-4 border-t border-slate-700">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetailModal;