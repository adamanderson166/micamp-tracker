import { Partner } from '../types';

const STORAGE_KEY = 'micamp-partners';

export const savePartners = (partners: Partner[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(partners));
  } catch (error) {
    console.error('Error saving partners to localStorage:', error);
  }
};

export const loadPartners = (): Partner[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading partners from localStorage:', error);
  }
  return [];
};

export const clearPartners = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing partners from localStorage:', error);
  }
};
