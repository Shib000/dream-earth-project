import { create } from 'zustand';
import { Product, ProductsResponse } from '@/types';
import { productsAPI } from '@/lib/api';

interface ProductsState {
  products: Product[];
  currentProduct: Product | null;
  categories: string[];
  total: number;
  skip: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedCategory: string;
  cache: Map<string, { data: ProductsResponse | Product | string[]; timestamp: number }>;
  cacheExpiry: number;
  
  fetchProducts: (limit?: number, skip?: number, useCache?: boolean) => Promise<void>;
  searchProducts: (query: string, useCache?: boolean) => Promise<void>;
  fetchProductsByCategory: (category: string, useCache?: boolean) => Promise<void>;
  fetchProductById: (id: number, useCache?: boolean) => Promise<void>;
  fetchCategories: (useCache?: boolean) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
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
 *   2. Cache key includes query parameters (limit, skip, search query, category)
 *   3. Cache expiry set to 5 minutes
 *   4. Cache is checked before making API calls
 *   5. Cache is cleared on logout or manual clear
 */
const CACHE_EXPIRY = 5 * 60 * 1000;

export const useProductsStore = create<ProductsState>((set, get) => ({
  products: [],
  currentProduct: null,
  categories: [],
  total: 0,
  skip: 0,
  limit: 10,
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedCategory: '',
  cache: new Map(),
  cacheExpiry: CACHE_EXPIRY,

  fetchProducts: async (limit = 10, skip = 0, useCache = true) => {
    const cacheKey = `products_${limit}_${skip}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      const data = cached.data as ProductsResponse;
      set({
        products: data.products,
        total: data.total,
        skip: data.skip,
        limit: data.limit,
      });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const response = await productsAPI.getProducts(limit, skip);
      set({
        products: response.products,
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
        error: error.response?.data?.message || 'Failed to fetch products',
        isLoading: false,
      });
    }
  },

  searchProducts: async (query: string, useCache = true) => {
    if (!query.trim()) {
      get().fetchProducts();
      return;
    }

    const cacheKey = `products_search_${query}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      const data = cached.data as ProductsResponse;
      set({
        products: data.products,
        total: data.total,
        skip: data.skip,
        limit: data.limit,
        searchQuery: query,
      });
      return;
    }

    set({ isLoading: true, error: null, searchQuery: query });
    try {
      const response = await productsAPI.searchProducts(query);
      set({
        products: response.products,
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
        error: error.response?.data?.message || 'Failed to search products',
        isLoading: false,
      });
    }
  },

  fetchProductsByCategory: async (category: string, useCache = true) => {
    if (!category) {
      get().fetchProducts();
      return;
    }

    const cacheKey = `products_category_${category}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      const data = cached.data as ProductsResponse;
      set({
        products: data.products,
        total: data.total,
        skip: data.skip,
        limit: data.limit,
        selectedCategory: category,
      });
      return;
    }

    set({ isLoading: true, error: null, selectedCategory: category });
    try {
      const response = await productsAPI.getProductsByCategory(category);
      set({
        products: response.products,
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
        error: error.response?.data?.message || 'Failed to fetch products by category',
        isLoading: false,
      });
    }
  },

  fetchProductById: async (id: number, useCache = true) => {
    const cacheKey = `product_${id}`;
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      set({ currentProduct: cached.data as Product });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const product = await productsAPI.getProductById(id);
      set({
        currentProduct: product,
        isLoading: false,
      });
      
      const cache = get().cache;
      if (cache.size >= 50) {
        const firstKey = cache.keys().next().value;
        if (firstKey) {
          cache.delete(firstKey);
        }
      }
      cache.set(cacheKey, { data: product, timestamp: now });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch product',
        isLoading: false,
      });
    }
  },

  fetchCategories: async (useCache = true) => {
    const cacheKey = 'categories';
    const cached = get().cache.get(cacheKey);
    const now = Date.now();

    if (useCache && cached && (now - cached.timestamp) < get().cacheExpiry) {
      set({ categories: cached.data as string[] });
      return;
    }

    set({ isLoading: true, error: null });
    try {
      const categories = await productsAPI.getCategories();
      set({
        categories,
        isLoading: false,
      });
      
      const cache = get().cache;
      if (cache.size >= 50) {
        const firstKey = cache.keys().next().value;
        if (firstKey) {
          cache.delete(firstKey);
        }
      }
      cache.set(cacheKey, { data: categories, timestamp: now });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch categories',
        isLoading: false,
      });
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  setSelectedCategory: (category: string) => {
    set({ selectedCategory: category });
  },

  clearCache: () => {
    set({ cache: new Map() });
  },
}));

