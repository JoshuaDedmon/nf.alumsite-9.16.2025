import React, { useState, useEffect } from 'react';
import { getAllUsers } from '../services/supabase';
import NavigationBar from './NavigationBar';
import MapComponent from './MapComponent';
import ProfileModal from './ProfileModal';
import AdminUploadModal from './AdminUploadModal';
import { User } from '../types/database.types';

type ModalType = 'profile' | 'upload' | null;

interface MapPageProps {
  session: any;
}

const MapPage: React.FC<MapPageProps> = ({ session }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMyCohort, setShowMyCohort] = useState(false);
  const [selectedMajor, setSelectedMajor] = useState('');
  const [selectedCohorts, setSelectedCohorts] = useState<string[]>([]);
  const [isAllCohortsSelected, setIsAllCohortsSelected] = useState(true);

  const fetchUsers = async () => {
    try {
      const allUsers = await getAllUsers();
      setUsers(allUsers);
      const loggedInUser = allUsers.find(user => user.email === session.user.email);
      if (loggedInUser) {
        setCurrentUser(loggedInUser);
      }
    } catch (err) {
      setError('Failed to load user data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [session]);

  const handleProfileUpdate = (updatedUser: User) => {
    setUsers(prevUsers => 
      prevUsers.map(user => 
        user.id === updatedUser.id ? updatedUser : user
      )
    );
    if (updatedUser.id === currentUser?.id) {
      setCurrentUser(updatedUser);
    }
    setActiveModal(null);
  };

  const filteredUsers = users.filter(user => {
    if (!user.visible) return false;
    
    if (currentUser?.admin) {
      if (!isAllCohortsSelected && selectedCohorts.length === 0) return false;
      if (!isAllCohortsSelected && selectedCohorts.length > 0) {
        return selectedCohorts.includes(user.cohort);
      }
    } else if (showMyCohort && user.cohort !== currentUser?.cohort) {
      return false;
    }
    
    if (selectedMajor && !user.major?.toLowerCase().includes(selectedMajor.toLowerCase())) {
      return false;
    }
    
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[#4d1979]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-red-500 text-center">
          <h2 className="text-xl font-bold">Error</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="h-screen relative bg-slate-900">
      <NavigationBar
        users={users}
        onProfileClick={() => setActiveModal('profile')}
        onUploadClick={() => setActiveModal('upload')}
        currentUser={currentUser}
        showMyCohort={showMyCohort}
        onCohortChange={setShowMyCohort}
        selectedMajor={selectedMajor}
        onMajorChange={setSelectedMajor}
        onUserUpdate={handleProfileUpdate}
        selectedCohorts={selectedCohorts}
        onCohortsChange={(cohorts, isAll) => {
          setSelectedCohorts(cohorts);
          setIsAllCohortsSelected(isAll);
        }}
        isAllCohortsSelected={isAllCohortsSelected}
      />
      
      <MapComponent 
        users={filteredUsers}
        currentUser={currentUser}
        showMyCohort={showMyCohort}
        selectedMajor={selectedMajor}
        onUserUpdate={handleProfileUpdate}
      />

      {activeModal === 'profile' && currentUser && (
        <ProfileModal 
          user={currentUser}
          currentUser={currentUser}
          onClose={() => setActiveModal(null)} 
          onUpdate={handleProfileUpdate}
        />
      )}

      {activeModal === 'upload' && currentUser.admin && (
        <AdminUploadModal
          onClose={() => setActiveModal(null)}
          onUsersUpdate={fetchUsers}
        />
      )}
    </div>
  );
};

export default MapPage;