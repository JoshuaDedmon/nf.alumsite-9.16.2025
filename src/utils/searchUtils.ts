import { User } from '../types/database.types';

// Calculate match score for a user based on search query
export const getMatchScore = (user: User, query: string): number => {
  const normalizedQuery = query.toLowerCase();
  const name = user.name.toLowerCase();
  
  // Exact name match gets highest priority
  if (name === normalizedQuery) return 100;
  
  // Name starts with query gets high priority
  if (name.startsWith(normalizedQuery)) return 90;
  
  // Individual name parts match gets medium-high priority
  const nameParts = name.split(' ');
  if (nameParts.some(part => part === normalizedQuery)) return 80;
  if (nameParts.some(part => part.startsWith(normalizedQuery))) return 70;
  
  // Name contains query gets medium priority
  if (name.includes(normalizedQuery)) return 60;
  
  // Other fields get lower priority
  if (user.company?.toLowerCase().includes(normalizedQuery)) return 40;
  if (user.role?.toLowerCase().includes(normalizedQuery)) return 30;
  if (user.city?.toLowerCase().includes(normalizedQuery)) return 20;
  if (user.state?.toLowerCase().includes(normalizedQuery)) return 10;
  
  return 0;
};

// Sort search results by relevance
export const sortSearchResults = (results: User[], query: string): User[] => {
  return [...results].sort((a, b) => {
    const scoreA = getMatchScore(a, query);
    const scoreB = getMatchScore(b, query);
    
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    
    // If scores are equal, sort alphabetically by name
    return a.name.localeCompare(b.name);
  });
};