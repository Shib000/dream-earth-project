import axios from 'axios';
import { AuthResponse, LoginCredentials, UsersResponse, ProductsResponse, User, Product } from '@/types';

const API_BASE_URL = 'https://dummyjson.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post<any>('/auth/login', credentials);
    return {
      ...response.data,
      token: response.data.accessToken || response.data.token,
    };
  },
};

export const usersAPI = {
  getUsers: async (limit: number = 10, skip: number = 0): Promise<UsersResponse> => {
    const response = await api.get<UsersResponse>(`/users?limit=${limit}&skip=${skip}`);
    return response.data;
  },
  searchUsers: async (query: string): Promise<UsersResponse> => {
    const response = await api.get<UsersResponse>(`/users/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
  getUserById: async (id: number): Promise<User> => {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },
};

export const productsAPI = {
  getProducts: async (limit: number = 10, skip: number = 0): Promise<ProductsResponse> => {
    const response = await api.get<ProductsResponse>(`/products?limit=${limit}&skip=${skip}`);
    return response.data;
  },
  searchProducts: async (query: string): Promise<ProductsResponse> => {
    const response = await api.get<ProductsResponse>(`/products/search?q=${encodeURIComponent(query)}`);
    return response.data;
  },
  getProductsByCategory: async (category: string): Promise<ProductsResponse> => {
    const response = await api.get<ProductsResponse>(`/products/category/${encodeURIComponent(category)}`);
    return response.data;
  },
  getProductById: async (id: number): Promise<Product> => {
    const response = await api.get<Product>(`/products/${id}`);
    return response.data;
  },
  getCategories: async (): Promise<string[]> => {
    const response = await api.get<Array<{ slug: string; name: string; url: string }>>('/products/categories');
    return response.data.map((cat) => cat.slug);
  },
};

