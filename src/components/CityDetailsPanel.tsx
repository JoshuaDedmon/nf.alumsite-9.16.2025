import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { User } from '../types/database.types';
import { getLinkedInIconUrl } from '../services/supabase';
import { sortUsers } from '../utils/sortUtils';
import ProfileModal from './ProfileModal';

interface CityDetailsPanelProps {
  city: string;
  state: string;
  users: User[];
  onClose: () => void;
  currentUser: User;
  onUserUpdate: (user: User) => void;
}

const CityDetailsPanel: React.FC<CityDetailsPanelProps> = ({ 
  city, 
  state, 
  users, 
  onClose,
  currentUser,
  onUserUpdate
}) => {
  const [linkedInIconUrl, setLinkedInIconUrl] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const sortedUsers = sortUsers(users);

  useEffect(() => {
    getLinkedInIconUrl().then(url => setLinkedInIconUrl(url));
  }, []);

  const handleUserClick = (user: User) => {
    if (currentUser.admin) {
      setSelectedUser(user);
    }
  };

  return (
    <>
      <div className="fixed inset-y-0 right-0 w-full md:w-[400px] bg-white shadow-lg transform transition-transform duration-300 ease-in-out z-[1000] mt-16">
        <div className="h-full flex flex-col">
          <div className="flex justify-between items-center py-4 px-4 md:py-8 md:px-6 border-b border-gray-200">
            <h2 className="text-lg md:text-xl font-semibold text-[#4d1979]">
              {city}, {state}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors p-2 hover:bg-gray-100 rounded-full"
              aria-label="Close panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:space-y-6">
            {sortedUsers.map((user) => (
              <div 
                key={user.id} 
                className={`border border-gray-100 rounded-lg p-4 hover:shadow-md transition-shadow ${
                  currentUser.admin ? 'cursor-pointer' : ''
                }`}
                onClick={() => handleUserClick(user)}
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-gray-900">{user.name}</h3>
                    {user.cohort && (
                      <p className="text-sm text-[#4d1979]">{user.cohort} Cohort</p>
                    )}
                    {user.role && (
                      <p className="text-sm text-gray-600">{user.role}</p>
                    )}
                    {user.company && (
                      <p className="text-sm text-gray-600">{user.company}</p>
                    )}
                    {user.major && (
                      <p className="text-sm text-gray-500">{user.major}</p>
                    )}
                  </div>
                  {user.linkedin && linkedInIconUrl && (
                    <a
                      href={user.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-shrink-0 ml-4"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <img 
                        src={linkedInIconUrl}
                        alt="LinkedIn" 
                        className="w-6 h-6 hover:opacity-80 transition-opacity"
                      />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedUser && (
        <ProfileModal
          user={selectedUser}
          currentUser={currentUser}
          onClose={() => setSelectedUser(null)}
          onUpdate={(updatedUser) => {
            onUserUpdate(updatedUser);
            setSelectedUser(null);
          }}
        />
      )}
    </>
  );
};

export default CityDetailsPanel;