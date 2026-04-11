import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Types
export interface User {
  id: string;
  email: string;
  name: string;
  is_admin: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  event_type: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  image_base64?: string;
  is_important: boolean;
  created_at: string;
}

export interface YouthGroup {
  id: string;
  name: string;
  description: string;
  leader: string;
  meeting_day: string;
  meeting_time: string;
  location: string;
  created_at: string;
}

export interface MediaContent {
  id: string;
  title: string;
  description: string;
  media_type: string;
  url: string;
  thumbnail_base64?: string;
  created_at: string;
}

export interface ChurchInfo {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  facebook: string;
  youtube: string;
  about: string;
  latitude?: number;
  longitude?: number;
  updated_at: string;
}

export interface ChildActivity {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  location: string;
  activity_type: string;
  created_at: string;
}

// Auth
export const authService = {
  register: (data: { email: string; password: string; name: string }) => api.post<AuthResponse>('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post<AuthResponse>('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get<User>('/auth/me'),
  deleteAccount: () => api.delete('/auth/delete-account'),
};

// Users
export const userService = {
  getAll: () => api.get<User[]>('/users'),
  makeAdmin: (id: string) => api.put(`/users/${id}/make-admin`),
  removeAdmin: (id: string) => api.put(`/users/${id}/remove-admin`),
  delete: (id: string) => api.delete(`/users/${id}`),
};

// Content
export const eventService = {
  getAll: () => api.get<Event[]>('/events'),
  getByType: (type: string) => api.get<Event[]>(`/events/${type}`),
  create: (data: any) => api.post<Event>('/events', data),
  delete: (id: string) => api.delete(`/events/${id}`),
};

export const announcementService = {
  getAll: () => api.get<Announcement[]>('/announcements'),
  getImportant: () => api.get<Announcement[]>('/announcements/important'),
  create: (data: any) => api.post<Announcement>('/announcements', data),
  delete: (id: string) => api.delete(`/announcements/${id}`),
};

export const youthGroupService = {
  getAll: () => api.get<YouthGroup[]>('/youth-groups'),
  create: (data: any) => api.post<YouthGroup>('/youth-groups', data),
  delete: (id: string) => api.delete(`/youth-groups/${id}`),
};

export const childActivityService = {
  getAll: () => api.get<ChildActivity[]>('/children-activities'),
  create: (data: any) => api.post<ChildActivity>('/children-activities', data),
  delete: (id: string) => api.delete(`/children-activities/${id}`),
};

export const mediaService = {
  getAll: () => api.get<MediaContent[]>('/media'),
  create: (data: any) => api.post<MediaContent>('/media', data),
  delete: (id: string) => api.delete(`/media/${id}`),
};

export const churchService = {
  getInfo: () => api.get<ChurchInfo>('/church-info'),
  updateInfo: (data: any) => api.put<ChurchInfo>('/church-info', data),
};

export const seedData = () => api.post('/seed');

export default api;
