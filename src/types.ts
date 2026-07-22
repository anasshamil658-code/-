/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Book {
  id: string;
  title: string;
  author: string;
  rating: number;
  reviewsCount: string;
  coverUrl: string;
  description: string;
  category: string;
  tags: string[];
  pagesCount: number;
  content: string[]; // Array of strings representing pages
  isPremium?: boolean;
}

export interface Category {
  id: string;
  name: string;
  bookCount: number;
  iconName: string; // Lucide icon name or emoji representation
  description: string;
}

export interface UserStats {
  booksRead: number;
  readingHours: number;
  collectionsCount: number;
}

export interface UserProfile {
  name: string;
  email: string;
  avatarUrl: string;
  isPremium: boolean;
  stats: UserStats;
}

export type ScreenType = 
  | 'SPLASH'
  | 'HOME'
  | 'CATEGORIES'
  | 'BOOK_DETAILS'
  | 'READING'
  | 'SEARCH'
  | 'LIBRARY'
  | 'LIBRARY_UPLOAD'
  | 'PUBLISH'
  | 'PROFILE'
  | 'NOTIFICATIONS'
  | 'DOWNLOADS'
  | 'MUSIC';

export type LibraryTab = 'FAVORITES' | 'READING_NOW' | 'COMPLETED' | 'SAVED' | 'UPLOADED';

export interface UserProgress {
  bookId: string;
  currentPage: number;
  lastReadAt: string;
  status: 'READING_NOW' | 'COMPLETED' | 'SAVED';
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  duration: string;
  size: string;
  genre: string;
  coverUrl: string;
  frequency: number; // base frequency for Web Audio synthesizer fallback
  type: OscillatorType;
  audioUrl: string; // Direct streamable URL or Blob URL
  isCustom?: boolean; // Flag for user uploaded files
  meaning?: string; // Poetic and rich meaning or backstory of the song
}

