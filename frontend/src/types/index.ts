export type Role = "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "REPORTER" | "CONTRIBUTOR";

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface Author {
  id: number;
  name: string;
  avatarUrl?: string | null;
}

export interface Category {
  id: number;
  name: string;
  nameEn?: string | null;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  sortOrder?: number;
  articleCount?: number;
}

export interface ArticleImage {
  id: number;
  url: string;
  caption?: string | null;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Article {
  id: number;
  slug: string;
  title: string;
  titleEn?: string | null;
  excerpt: string;
  excerptEn?: string | null;
  content: string;
  contentEn?: string | null;
  imageUrl?: string | null;
  imageAlt?: string | null;
  category: Category | null;
  author: Author | null;
  tags: Tag[];
  gallery: ArticleImage[];
  videoUrl?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  readingTime: number;
  views: number;
  featured: boolean;
  breaking: boolean;
  sponsored: boolean;
  status?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  commentCount?: number;
}

export interface ArticleRef {
  slug: string;
  title: string;
}

export interface Comment {
  id: number;
  authorName: string;
  content: string;
  createdAt: string;
  approved: boolean;
  replies?: Comment[];
}

export interface Specialisation {
  id: number;
  name: string;
  slug: string;
}

export interface Clinic {
  id?: number;
  name: string;
  address: string;
  area?: string | null;
  phone?: string | null;
  mapUrl?: string | null;
}

export interface Doctor {
  id: number;
  slug: string;
  name: string;
  nameEn?: string | null;
  imageUrl?: string | null;
  specialisation: Specialisation | null;
  qualification?: string | null;
  experienceYears?: number | null;
  clinic?: Clinic | null;
  about?: string | null;
  languages?: string | null;
  consultationFee?: number | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  timings: { day: string; from: string; to: string }[];
  availability: string[];
  verified: boolean;
  sponsored: boolean;
  published?: boolean;
}

export type EventType =
  | "FESTIVAL"
  | "CULTURAL"
  | "COMMUNITY"
  | "SCHOOL"
  | "COLLEGE"
  | "MEETING"
  | "SPORTS";

export interface EventItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  content?: string | null;
  imageUrl?: string | null;
  location?: string | null;
  venue?: string | null;
  startAt: string;
  endAt?: string | null;
  type: EventType;
  featured: boolean;
  published?: boolean;
  gallery?: ArticleImage[];
  videoUrl?: string | null;
}

export interface Ad {
  id: number;
  title: string;
  imageUrl: string;
  targetUrl: string;
  position: string;
  sponsor?: string | null;
  active: boolean;
  startAt?: string | null;
  endAt?: string | null;
}

export interface SiteSettings {
  siteName: string;
  siteNameEn: string;
  tagline?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  address?: string | null;
  facebookUrl?: string | null;
  twitterUrl?: string | null;
  instagramUrl?: string | null;
  youtubeUrl?: string | null;
  whatsappNumber?: string | null;
  footerText?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  mapEmbedUrl?: string | null;
}

export interface HomeData {
  breaking: Article[];
  featured: Article[];
  latest: Article[];
  trending: Article[];
  popular: Article[];
  categories: Category[];
  events: EventItem[];
  doctors: Doctor[];
  gallery: ArticleImage[];
  videos: Article[];
  announcements: Article[];
  ads: Ad[];
  settings: SiteSettings | null;
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface DashboardStats {
  publishedArticles: number;
  draftArticles: number;
  totalViews: number;
  totalUsers: number;
  pendingSubmissions: number;
  contactEnquiries: number;
  appointmentEnquiries: number;
  pendingComments: number;
  mostViewed: Article[];
  recentActivities: { id: number; action: string; actor: string; at: string }[];
  traffic: { date: string; views: number }[];
  categoryBreakdown: { name: string; count: number }[];
}

export interface MediaItem {
  id: number;
  url: string;
  fileName: string;
  contentType?: string | null;
  sizeBytes?: number | null;
  altText?: string | null;
  createdAt: string;
}

export interface Enquiry {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  subject?: string | null;
  message: string;
  status: "PENDING" | "RESOLVED";
  internalNote?: string | null;
  createdAt: string;
  type?: string;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  url?: string | null;
  level: string;
  read: boolean;
  createdAt: string;
}
