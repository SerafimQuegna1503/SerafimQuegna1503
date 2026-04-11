import axios from 'axios';
import Constants from 'expo-constants';

const API_URL = process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8001';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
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

// API Functions
export const eventService = {
  getAll: () => api.get<Event[]>('/events'),
  getByType: (type: string) => api.get<Event[]>(`/events/${type}`),
  create: (event: Omit<Event, 'id' | 'created_at'>) => api.post<Event>('/events', event),
  delete: (id: string) => api.delete(`/events/${id}`),
};

export const announcementService = {
  getAll: () => api.get<Announcement[]>('/announcements'),
  getImportant: () => api.get<Announcement[]>('/announcements/important'),
  create: (announcement: Omit<Announcement, 'id' | 'created_at'>) => api.post<Announcement>('/announcements', announcement),
  delete: (id: string) => api.delete(`/announcements/${id}`),
};

export const youthGroupService = {
  getAll: () => api.get<YouthGroup[]>('/youth-groups'),
  create: (group: Omit<YouthGroup, 'id' | 'created_at'>) => api.post<YouthGroup>('/youth-groups', group),
  delete: (id: string) => api.delete(`/youth-groups/${id}`),
};

export const mediaService = {
  getAll: () => api.get<MediaContent[]>('/media'),
  create: (media: Omit<MediaContent, 'id' | 'created_at'>) => api.post<MediaContent>('/media', media),
  delete: (id: string) => api.delete(`/media/${id}`),
};

export const churchService = {
  getInfo: () => api.get<ChurchInfo>('/church-info'),
  updateInfo: (info: Omit<ChurchInfo, 'id' | 'updated_at'>) => api.put<ChurchInfo>('/church-info', info),
};

export const seedData = () => api.post('/seed');

export default api;
