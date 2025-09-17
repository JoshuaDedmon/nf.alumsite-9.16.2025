import React, { useState, useEffect, useRef } from 'react';
import { User } from '../types/database.types';

interface AdminCohortSelectorProps {
  users: User[];
  selectedCohorts: string[];
  onCohortsChange: (cohorts: string[], isAll: boolean) => void;
  onClose?: () => void;
  isAllSelected: boolean;
}

export const AdminCohortSelector: React.FC<AdminCohortSelectorProps> = ({
  users,
  selectedCohorts,
  onCohortsChange,
  onClose,
  isAllSelected,
}) => {
  const [allCohorts, setAllCohorts] = useState<string[]>([]);
  const selectorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectorRef.current && !selectorRef.current.contains(event.target as Node)) {
        onClose?.();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  useEffect(() => {
    const cohorts = [...new Set(users
      .map(user => user.cohort)
      .filter(cohort => cohort)
    )].sort((a, b) => parseInt(b) - parseInt(a));
    
    setAllCohorts(cohorts);
  }, [users]);

  const handleSelectAll = (checked: boolean) => {
    onCohortsChange(checked ? allCohorts : [], checked);
  };

  const handleCohortToggle = (cohort: string, checked: boolean) => {
    const newSelection = checked
      ? [...selectedCohorts, cohort]
      : selectedCohorts.filter(c => c !== cohort);
    
    const isAll = newSelection.length === allCohorts.length;
    onCohortsChange(newSelection, isAll);
  };

  return (
    <div ref={selectorRef} className="bg-white rounded-md shadow-lg py-2 w-48">
      <div className="px-3 py-2 border-b border-gray-200">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={isAllSelected}
            onChange={(e) => handleSelectAll(e.target.checked)}
            className="h-4 w-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
          />
          <span className="text-sm font-medium text-gray-700">All Cohorts</span>
        </label>
      </div>
      <div className="max-h-64 overflow-y-auto">
        {allCohorts.map(cohort => (
          <div key={cohort} className="px-3 py-2 hover:bg-gray-50">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={isAllSelected || selectedCohorts.includes(cohort)}
                onChange={(e) => handleCohortToggle(cohort, e.target.checked)}
                className="h-4 w-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
              />
              <span className="text-sm text-gray-700">{cohort}</span>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};