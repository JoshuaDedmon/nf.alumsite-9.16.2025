// Extract last name from full name
export const getLastName = (fullName: string): string => {
  const parts = fullName.trim().split(' ');
  return parts.length > 1 ? parts[parts.length - 1] : parts[0];
};

// Sort users by cohort (desc) and last name (asc)
export const sortUsers = (users: any[]): any[] => {
  return [...users].sort((a, b) => {
    // First sort by cohort (descending)
    const cohortA = parseInt(a.cohort) || 0;
    const cohortB = parseInt(b.cohort) || 0;
    if (cohortB !== cohortA) {
      return cohortB - cohortA;
    }
    
    // Then sort by last name (ascending)
    const lastNameA = getLastName(a.name).toLowerCase();
    const lastNameB = getLastName(b.name).toLowerCase();
    return lastNameA.localeCompare(lastNameB);
  });
};