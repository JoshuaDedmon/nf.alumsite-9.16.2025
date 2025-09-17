import React, { useState, useEffect } from 'react';
import { User, Mail, LogOut, Menu, X, Search, Upload, Eye } from 'lucide-react';
import { signOut, getTcuLogoUrl } from '../services/supabase';
import SearchBar from './SearchBar';
import { AdminCohortSelector } from './AdminCohortSelector';
import VisibilityModal from './VisibilityModal';
import { User as UserType } from '../types/database.types';

interface NavigationBarProps {
  users: UserType[];
  onProfileClick: () => void;
  onUploadClick: () => void;
  currentUser: UserType;
  showMyCohort?: boolean;
  onCohortChange?: (showMyCohort: boolean) => void;
  selectedMajor: string;
  onMajorChange: (major: string) => void;
  onUserUpdate: (user: UserType) => void;
  selectedCohorts: string[];
  onCohortsChange: (cohorts: string[], isAll: boolean) => void;
  isAllCohortsSelected: boolean;
}

const MAJORS = [
  { display: 'All Majors', value: '' },
  { display: 'Accounting', value: 'Accounting' },
  { display: 'Business Information Systems', value: 'Information' },
  { display: 'Economics', value: 'Economics' },
  { display: 'Entrepreneurship', value: 'Entrepreneurship' },
  { display: 'Finance', value: 'Finance' },
  { display: 'Management', value: 'Management' },
  { display: 'Marketing', value: 'Marketing' },
  { display: 'Supply Chain Management', value: 'Supply' }
];

const NavigationBar: React.FC<NavigationBarProps> = ({
  users,
  onProfileClick,
  onUploadClick,
  currentUser,
  showMyCohort = false,
  onCohortChange,
  selectedMajor,
  onMajorChange,
  onUserUpdate,
  selectedCohorts,
  onCohortsChange,
  isAllCohortsSelected
}) => {
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCohortSelector, setShowCohortSelector] = useState(false);
  const [showVisibilityModal, setShowVisibilityModal] = useState(false);

  const isAdmin = currentUser.admin;
  const allCohorts = [...new Set(users.map(user => user.cohort).filter(Boolean))];

  useEffect(() => {
    getTcuLogoUrl().then(url => setLogoUrl(url));
  }, []);

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const handleContactClick = () => {
    window.location.href = 'mailto:admin@neeleyfellows.com';
  };

  const getButtonText = () => {
    if (isAllCohortsSelected) return 'All Cohorts';
    return selectedCohorts.length === 0 ? '0 Selected' : `${selectedCohorts.length} Selected`;
  };

  const filteredUsers = users.filter(user => {
    if (!user.visible) return false;
    if (isAdmin) {
      if (!isAllCohortsSelected && selectedCohorts.length === 0) return false;
      if (!isAllCohortsSelected && selectedCohorts.length > 0) {
        return selectedCohorts.includes(user.cohort);
      }
    } else if (showMyCohort && user.cohort !== currentUser.cohort) {
      return false;
    }
    if (selectedMajor && !user.major?.toLowerCase().includes(selectedMajor.toLowerCase())) return false;
    return true;
  });

  const menuItems = [
    {
      label: 'Profile',
      icon: User,
      onClick: () => {
        onProfileClick();
        setMenuOpen(false);
      }
    },
    ...(isAdmin ? [
      {
        label: 'Upload Users',
        icon: Upload,
        onClick: () => {
          onUploadClick();
          setMenuOpen(false);
        }
      },
      {
        label: 'Visibility',
        icon: Eye,
        onClick: () => {
          setShowVisibilityModal(true);
          setMenuOpen(false);
        }
      }
    ] : []),
    {
      label: 'Contact',
      icon: Mail,
      onClick: () => {
        handleContactClick();
        setMenuOpen(false);
      }
    },
    {
      label: 'Logout',
      icon: LogOut,
      onClick: handleLogout
    }
  ];

  return (
    <>
      <div className="fixed top-0 left-0 right-0 z-[1001] bg-white shadow-md">
        <div className="max-w-[1920px] mx-auto">
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center h-16">
            {/* Logo - Fixed left with adjusted padding */}
            <div className="flex-shrink-0 pl-6">
              <img src={logoUrl} alt="TCU Logo" className="h-12 w-auto" />
            </div>

            {/* Search and Filters - Centered */}
            <div className="flex-1 flex items-center justify-start space-x-6 px-6">
              <div className="w-[400px]">
                <SearchBar 
                  users={filteredUsers} 
                  currentUser={currentUser}
                  onUserUpdate={onUserUpdate}
                />
              </div>

              <div className="relative">
                {isAdmin ? (
                  <button
                    onClick={() => setShowCohortSelector(!showCohortSelector)}
                    className="h-10 px-4 rounded-md border border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 bg-white text-gray-700 hover:bg-gray-50"
                  >
                    {getButtonText()}
                  </button>
                ) : (
                  <select
                    value={showMyCohort ? "my-cohort" : "all"}
                    onChange={(e) => onCohortChange?.(e.target.value === "my-cohort")}
                    className="h-10 w-40 rounded-md border border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 bg-white"
                  >
                    <option value="all" className="px-3 py-2">All Cohorts</option>
                    <option value="my-cohort" className="px-3 py-2">My Cohort ({currentUser.cohort})</option>
                  </select>
                )}

                {showCohortSelector && isAdmin && (
                  <div className="absolute top-12 left-0 z-50">
                    <AdminCohortSelector
                      users={users}
                      selectedCohorts={selectedCohorts}
                      onCohortsChange={onCohortsChange}
                      onClose={() => setShowCohortSelector(false)}
                      isAllSelected={isAllCohortsSelected}
                    />
                  </div>
                )}
              </div>

              <select
                value={selectedMajor}
                onChange={(e) => onMajorChange(e.target.value)}
                className="h-10 w-[250px] rounded-md border border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 bg-white"
                style={{ minWidth: '250px' }}
              >
                {MAJORS.map(major => (
                  <option 
                    key={major.value} 
                    value={major.value}
                    className="px-3 py-2"
                  >
                    {major.display}
                  </option>
                ))}
              </select>
            </div>

            {/* Menu Button - Fixed right */}
            <div className="flex-shrink-0 px-4">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="p-2 hover:bg-gray-100 rounded-md relative"
              >
                <Menu className="h-6 w-6 text-gray-700" />
              </button>

              {menuOpen && (
                <div className="absolute right-4 top-14 w-48 bg-white rounded-md shadow-lg py-1 z-50">
                  {menuItems.map((item, index) => (
                    <button
                      key={item.label}
                      onClick={item.onClick}
                      className="flex items-center w-full px-4 py-2 text-gray-700 hover:bg-gray-100"
                    >
                      <item.icon className="h-5 w-5 mr-3" />
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Navigation */}
          <div className="lg:hidden">
            <div className="flex items-center justify-between h-16 px-4">
              <div className="flex items-center">
                <img src={logoUrl} alt="TCU Logo" className="h-10 w-auto" />
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowSearch(!showSearch)}
                  className="p-2 text-gray-700 hover:bg-gray-100 rounded-md"
                >
                  <Search className="h-6 w-6" />
                </button>
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 text-gray-700 hover:bg-gray-100 rounded-md"
                >
                  {mobileMenuOpen ? (
                    <X className="h-6 w-6" />
                  ) : (
                    <Menu className="h-6 w-6" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Search */}
            {showSearch && (
              <div className="px-4 py-2 border-t border-gray-200">
                <SearchBar 
                  users={filteredUsers} 
                  currentUser={currentUser}
                  onUserUpdate={onUserUpdate}
                />
              </div>
            )}

            {/* Mobile Menu */}
            {mobileMenuOpen && (
              <div className="px-4 py-2 border-t border-gray-200 bg-white">
                <div className="space-y-4">
                  <div className="space-y-2">
                    {isAdmin ? (
                      <div className="relative">
                        <button
                          onClick={() => setShowCohortSelector(!showCohortSelector)}
                          className="w-full h-10 px-4 rounded-md border border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 bg-white text-gray-700 hover:bg-gray-50 text-left"
                        >
                          {getButtonText()}
                        </button>
                        {showCohortSelector && (
                          <div className="absolute top-12 left-0 right-0 z-50">
                            <AdminCohortSelector
                              users={users}
                              selectedCohorts={selectedCohorts}
                              onCohortsChange={onCohortsChange}
                              onClose={() => setShowCohortSelector(false)}
                              isAllSelected={isAllCohortsSelected}
                            />
                          </div>
                        )}
                      </div>
                    ) : (
                      <select
                        value={showMyCohort ? "my-cohort" : "all"}
                        onChange={(e) => onCohortChange?.(e.target.value === "my-cohort")}
                        className="w-full h-10 rounded-md border border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 bg-white"
                      >
                        <option value="all" className="px-3 py-2">All Cohorts</option>
                        <option value="my-cohort" className="px-3 py-2">My Cohort ({currentUser.cohort})</option>
                      </select>
                    )}

                    <select
                      value={selectedMajor}
                      onChange={(e) => onMajorChange(e.target.value)}
                      className="w-full h-10 rounded-md border border-gray-300 text-sm focus:border-purple-500 focus:ring-purple-500 bg-white"
                    >
                      {MAJORS.map(major => (
                        <option 
                          key={major.value} 
                          value={major.value}
                          className="px-3 py-2"
                        >
                          {major.display}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    {menuItems.map((item) => (
                      <button
                        key={item.label}
                        onClick={item.onClick}
                        className="flex items-center w-full px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-md"
                      >
                        <item.icon className="h-5 w-5 mr-3" />
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showVisibilityModal && (
        <VisibilityModal
          users={users}
          onClose={() => setShowVisibilityModal(false)}
          onUsersUpdate={onUserUpdate}
        />
      )}
    </>
  );
};

export default NavigationBar;