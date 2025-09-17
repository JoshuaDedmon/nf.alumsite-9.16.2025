import { User } from '../types/database.types';

/**
 * Format a date string as MM/DD
 */
export const formatDateMD = (dateString: string): string => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    
    // Get month and day with leading zeros
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    
    return `${month}/${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

/**
 * Check if a birthday is today
 */
export const isBirthdayToday = (dateString: string): boolean => {
  try {
    const today = new Date();
    const birthday = new Date(dateString);
    
    if (isNaN(birthday.getTime())) {
      return false;
    }
    
    return (
      today.getMonth() === birthday.getMonth() &&
      today.getDate() === birthday.getDate()
    );
  } catch (error) {
    console.error('Error checking birthday:', error);
    return false;
  }
};

/**
 * Calculate days until next birthday
 * @returns Days until next birthday; 0 if birthday is today
 */
export const daysUntilBirthday = (dateString: string): number => {
  try {
    const today = new Date();
    const birthday = new Date(dateString);
    
    if (isNaN(birthday.getTime())) {
      return Infinity;
    }
    
    // Set birthday to current year
    const birthdayThisYear = new Date(
      today.getFullYear(),
      birthday.getMonth(),
      birthday.getDate()
    );
    
    // If birthday this year has passed, use next year's birthday
    if (birthdayThisYear < today) {
      birthdayThisYear.setFullYear(today.getFullYear() + 1);
    }
    
    // Calculate difference in days
    const diffTime = birthdayThisYear.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  } catch (error) {
    console.error('Error calculating days until birthday:', error);
    return Infinity;
  }
};

/**
 * Sort users by upcoming birthdays
 */
export const sortByUpcomingBirthday = (a: User, b: User): number => {
  const daysUntilA = daysUntilBirthday(a.birthday);
  const daysUntilB = daysUntilBirthday(b.birthday);
  
  return daysUntilA - daysUntilB;
};