// ============================================
// Core App Types
// ============================================

export interface Canteen {
  id: string;
  name: string;
  location: string;
  floors: number;
  totalSeats: number;
  description?: string;
  createdAt: string;
}

export interface Stall {
  id: string;
  canteenId: string;
  ownerId?: string;
  name: string;
  description?: string;
  cuisine: string;
  floor: number;
  zone?: string;
  priceMin: string;
  priceMax: string;
  spiceLevel: 'none' | 'mild' | 'medium' | 'hot' | 'extra_hot';
  tags?: string[];
  features?: string[];
  businessHoursWeekday?: string;
  businessHoursWeekend?: string;
  isOpen: boolean;
  isStaffWindow: boolean;
  seatCapacity?: number;
  distanceMeters?: number;
  coverImage?: string;
  avgRating?: string;
  reviewCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface StallPhoto {
  id: string;
  stallId: string;
  uploadedBy: string;
  url: string;
  caption?: string;
  photoType: 'storefront' | 'dining_area' | 'signature_dish' | 'general';
  sortOrder?: number;
  isApproved: boolean;
  createdAt: string;
}

export interface SignatureDish {
  id: string;
  stallId: string;
  name: string;
  description?: string;
  imageUrl?: string;
  recommendCount: number;
  keywords?: string[];
  createdAt: string;
}

export interface Review {
  id: string;
  stallId: string;
  userId: string;
  rating: number;
  content?: string;
  tags?: string[];
  photos?: string[];
  likes: number;
  isPinned: boolean;
  ownerReply?: string;
  ownerReplyAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewWithUser {
  review: Review;
  userName: string;
}

export interface ReviewWithStall {
  review: Review;
  stallName: string;
}

export interface UserPreference {
  id: string;
  userId: string;
  spiceLevel?: string;
  avoidFoods?: string[];
  budgetMin?: string;
  budgetMax?: string;
  preferredCuisines?: string[];
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

// ============================================
// API Response Types
// ============================================
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ============================================
// Filter / UI Types
// ============================================
export type SortOption = 'distance' | 'rating' | 'price';
export type SpiceLevel = 'none' | 'mild' | 'medium' | 'hot' | 'extra_hot';
export type AppView = 'home' | 'detail' | 'map' | 'reviews' | 'preferences' | 'owner' | 'admin-photos' | 'favorites';

export interface StallFilters {
  search: string;
  sortBy: SortOption;
  cuisine: string;
  spiceLevel: string;
  maxPrice: number;
  isStaffWindow: boolean;
  canteenId: string;
}
