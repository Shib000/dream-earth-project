import { create } from 'zustand';
import { User, UsersResponse } from '@/types';
import { usersAPI } from '@/lib/api';

interface UsersState {
  users: User[];
  currentUser: User | null;
  total: number;
  skip: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  cache: Map<string, { data: UsersResponse; timestamp: number }>;
  cacheExpiry: number;
  
  fetchUsers: (limit?: number, skip?: number, useCache?: boolean) => Promise<void>;
  searchUsers: (query: string, useCache?: boolean) => Promise<void>;
  fetchUserById: (id: number, useCache?: boolean) => Promise<void>;
  setSearchQuery: (query: string) => void;
  clearCache: () => void;
}

/**
 * Caching Strategy:
 * - Why caching is useful:
 *   1. Reduces API calls and improves performance
 *   2. Provides instant data display on navigation
 *   3. Reduces server load and improves user experience
 *   4. Works offline for previously fetched data
 * 
 * - Implementation:
 *   1. In-memory cache using Map with timestamp
 *   2. Cache key includes query parameters (limit, skip, search query)
 *   3. Cache expiry set to 5 minutes
 *   4. Cache is checked before making API calls
 *   5. Cache is cleared on logout or manual clear
 */
const CACHE_EXPIRY = 5 * 60 * 1000;

export const useUsersStore = create<UsersState>((set, get) => ({
  users: [],
  currentUser: null,
  total: 0,
  skip: 0,
  limit: 10,
  isLoading: false,
  error: null,
  searchQuery: '',
  cache: new Map(),
  cacheExpiry: CACHE_EXPIRY,

  fetchUsers: async (limit = 10, skip = 0, useCache = true) => {
    const cacheKey = `users_${limit}_${skip}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      set({
        users: cached.data.users,
        total: cached.data.total,
        skip: cached.data.skip,
        limit: cached.data.limit,
      });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await usersAPI.getUsers(limit, skip);
      set({
        users: response.users,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });
      
      const cache = get().cache;
      if (cache.size >= 50) {
        const firstKey = cache.keys().next().value;
        if (firstKey) {
          cache.delete(firstKey);
        }
      }
      cache.set(cacheKey, { data: response, timestamp: now });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch users',
        isLoading: false,
      });
    }
  },

  searchUsers: async (query: string, useCache = true) => {
    if (!query.trim()) {
      get().fetchUsers();
      return;
    }

    const cacheKey = `users_search_${query}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      set({
        users: cached.data.users,
        total: cached.data.total,
        skip: cached.data.skip,
        limit: cached.data.limit,
        searchQuery: query,
      });
      return;
    }

    set({ isLoading: true, error: null, searchQuery: query });
    try {
      const response = await usersAPI.searchUsers(query);
      set({
        users: response.users,
        total: response.total,
        skip: response.skip,
        limit: response.limit,
        isLoading: false,
      });
      
      const cache = get().cache;
      if (cache.size >= 50) {
        const firstKey = cache.keys().next().value;
        if (firstKey) {
          cache.delete(firstKey);
        }
      }
      cache.set(cacheKey, { data: response, timestamp: now });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to search users',
        isLoading: false,
      });
    }
  },

  fetchUserById: async (id: number, useCache = true) => {
    const cacheKey = `user_${id}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      set({ currentUser: cached.data.users[0] as any });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const user = await usersAPI.getUserById(id);
      set({
        currentUser: user,
        isLoading: false,
      });
      
      const cache = get().cache;
      if (cache.size >= 50) {
        const firstKey = cache.keys().next().value;
        if (firstKey) {
          cache.delete(firstKey);
        }
      }
      cache.set(cacheKey, { 
        data: { users: [user], total: 1, skip: 0, limit: 1 } as UsersResponse, 
        timestamp: now 
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch user',
        isLoading: false,
      });
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  clearCache: () => {
    set({ cache: new Map() });
  },
}));

