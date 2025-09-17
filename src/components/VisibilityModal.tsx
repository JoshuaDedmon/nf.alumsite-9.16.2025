import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { User } from '../types/database.types';
import { updateUserProfile } from '../services/supabase';

interface VisibilityModalProps {
  users: User[];
  onClose: () => void;
  onUsersUpdate: (user: User) => void;
}

const VisibilityModal: React.FC<VisibilityModalProps> = ({ users, onClose, onUsersUpdate }) => {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  // Filter and sort users
  const hiddenUsers = users.filter(user => !user.visible);
  const admins = hiddenUsers.filter(user => user.admin);
  const nonAdmins = hiddenUsers.filter(user => !user.admin)
    .sort((a, b) => {
      // Sort by cohort (desc) then name (asc)
      const cohortB = parseInt(b.cohort || '0');
      const cohortA = parseInt(a.cohort || '0');
      if (cohortB !== cohortA) return cohortB - cohortA;
      return a.name.localeCompare(b.name);
    });

  const handleMakeVisible = async () => {
    if (selectedUsers.length === 0) return;
    
    setLoading(true);
    setMessage(null);

    try {
      const updatePromises = selectedUsers.map(async (userId) => {
        const user = users.find(u => u.id === userId);
        if (user) {
          const updatedUser = await updateUserProfile(userId, { visible: true });
          onUsersUpdate({ ...user, visible: true });
        }
      });

      await Promise.all(updatePromises);

      setMessage({ 
        type: 'success', 
        text: `Successfully updated ${selectedUsers.length} profile${selectedUsers.length > 1 ? 's' : ''}` 
      });
      
      // Clear selection after successful update
      setSelectedUsers([]);
    } catch (error: any) {
      setMessage({ 
        type: 'error', 
        text: error.message || 'An error occurred while updating profiles' 
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-[1002] px-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <div className="flex items-center">
            <EyeOff className="h-5 w-5 text-gray-500 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Hidden Profiles</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-500 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6">
          {/* Admins Section */}
          {admins.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-500 mb-3">Administrators</h3>
              <div className="space-y-2">
                {admins.map(user => (
                  <div key={user.id} className="flex items-center p-3 bg-gray-50 rounded-md">
                    <span className="text-gray-900">{user.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Non-Admin Users Section */}
          {nonAdmins.length > 0 ? (
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-3">Hidden Profiles</h3>
              <div className="space-y-2">
                {nonAdmins.map(user => (
                  <div 
                    key={user.id} 
                    className="flex items-center p-3 bg-gray-50 rounded-md"
                  >
                    <input
                      type="checkbox"
                      checked={selectedUsers.includes(user.id)}
                      onChange={() => toggleUser(user.id)}
                      className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded mr-3"
                    />
                    <div>
                      <span className="text-gray-900">{user.name}</span>
                      {user.cohort && (
                        <span className="text-gray-500 ml-2">({user.cohort} Cohort)</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              No hidden profiles found
            </div>
          )}

          {message && (
            <div className={`mt-4 p-3 rounded-md ${
              message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
            }`}>
              {message.text}
            </div>
          )}

          <div className="flex justify-end mt-6 space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleMakeVisible}
              disabled={loading || selectedUsers.length === 0}
              className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 disabled:opacity-50"
            >
              <Eye className="h-4 w-4 mr-2" />
              Make Selected Visible
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisibilityModal;