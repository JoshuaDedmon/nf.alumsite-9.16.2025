import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import Fuse from 'fuse.js';
import { User } from '../types/database.types';
import { getLinkedInIconUrl } from '../services/supabase';
import { stateAbbreviations } from '../utils/states';
import { sortSearchResults } from '../utils/searchUtils';
import ProfileModal from './ProfileModal';

interface SearchBarProps {
  users: User[];
  currentUser: User;
  onUserUpdate: (user: User) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ users, currentUser, onUserUpdate }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [linkedInIconUrl, setLinkedInIconUrl] = useState('');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    getLinkedInIconUrl().then(url => setLinkedInIconUrl(url));
  }, []);

  const fuse = new Fuse(users.filter(user => user.visible !== false), {
    keys: ['name', 'company', 'role', 'city', 'state', 'cohort'],
    threshold: 0.3,
    ignoreLocation: true,
    findAllMatches: true,
    shouldSort: false,
    getFn: (obj, path) => {
      if (path === 'state') {
        const stateValue = obj.state;
        if (!stateValue) return '';
        
        if (stateValue.toUpperCase() === 'DC') {
          return ['DC', 'Washington DC', 'District of Columbia'];
        }
        
        const fullStateName = stateAbbreviations[stateValue.toUpperCase()];
        return fullStateName ? [stateValue, fullStateName] : stateValue;
      }
      return obj[path as keyof User] || '';
    }
  });

  useEffect(() => {
    if (query.trim()) {
      const searchResults = fuse.search(query).map(result => result.item);
      setResults(sortSearchResults(searchResults, query.trim()));
      setShowResults(true);
    } else {
      setResults([]);
      setShowResults(false);
    }
  }, [query]);

  const formatLocation = (city: string, state: string) => {
    if (state.toUpperCase() === 'DC') {
      return `Washington DC`;
    }
    return `${city}, ${state}`;
  };

  const handleUserClick = (user: User) => {
    if (currentUser.admin) {
      setSelectedUser(user);
    }
  };

  const handleUserUpdate = (updatedUser: User) => {
    setSelectedUser(null);
    onUserUpdate(updatedUser);
  };

  return (
    <div className="relative w-full">
      <div className="flex items-center">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder={isMobile ? "Search by name, company, or location" : "Search by name, company, role, or location..."}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 px-4 py-2 pl-10 pr-4 rounded-md bg-white text-gray-800 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          />
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {showResults && (
        <div className="absolute top-full mt-2 w-full max-h-[60vh] overflow-y-auto bg-white rounded-md shadow-lg z-50">
          <div className="p-2 flex justify-between items-center border-b border-gray-200">
            <span className="text-sm text-gray-600">
              {results.length} result{results.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={() => {
                setQuery('');
                setShowResults(false);
              }}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          {results.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {results.map((user) => (
                <div 
                  key={user.id} 
                  className={`p-4 hover:bg-gray-50 ${currentUser.admin ? 'cursor-pointer' : ''}`}
                  onClick={() => handleUserClick(user)}
                >
                  <div className="flex justify-between items-start">
                    <div>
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
                      {user.city && user.state && (
                        <p className="text-sm text-gray-500 mt-1">
                          {formatLocation(user.city, user.state)}
                        </p>
                      )}
                    </div>
                    {user.linkedin && linkedInIconUrl && (
                      <a
                        href={user.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0"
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
          ) : (
            <div className="p-4 text-center text-gray-500">
              No results found
            </div>
          )}
        </div>
      )}

      {selectedUser && (
        <ProfileModal
          user={selectedUser}
          currentUser={currentUser}
          onClose={() => setSelectedUser(null)}
          onUpdate={handleUserUpdate}
        />
      )}
    </div>
  );
};

export default SearchBar;