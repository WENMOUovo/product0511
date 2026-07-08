import { API_BASE_URL } from '../config/constants';
import type {
  ApiResponse,
  Canteen,
  Stall,
  StallPhoto,
  SignatureDish,
  Review,
  ReviewWithUser,
  ReviewWithStall,
  UserPreference,
  User,
} from '../types';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' };
};

// ============================================
// Canteens
// ============================================
export async function getCanteens(): Promise<ApiResponse<Canteen[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/canteens`);
  return res.json() as Promise<ApiResponse<Canteen[]>>;
}

// ============================================
// Stalls
// ============================================
export async function getStalls(params?: {
  canteenId?: string;
  cuisine?: string;
  spiceLevel?: string;
  maxPrice?: number;
  isStaffWindow?: boolean;
  search?: string;
  sortBy?: string;
}): Promise<ApiResponse<Stall[]>> {
  const query = new URLSearchParams();
  if (params?.canteenId) query.set('canteenId', params.canteenId);
  if (params?.cuisine) query.set('cuisine', params.cuisine);
  if (params?.spiceLevel) query.set('spiceLevel', params.spiceLevel);
  if (params?.maxPrice) query.set('maxPrice', String(params.maxPrice));
  if (params?.isStaffWindow !== undefined) query.set('isStaffWindow', String(params.isStaffWindow));
  if (params?.search) query.set('search', params.search);
  if (params?.sortBy) query.set('sortBy', params.sortBy);
  const res = await fetch(`${API_BASE_URL}/api/stalls?${query.toString()}`);
  return res.json() as Promise<ApiResponse<Stall[]>>;
}

export async function getStallById(id: string): Promise<ApiResponse<Stall>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/${id}`);
  return res.json() as Promise<ApiResponse<Stall>>;
}

// ============================================
// Photos
// ============================================
export async function getStallPhotos(stallId: string): Promise<ApiResponse<StallPhoto[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/${stallId}/photos`);
  return res.json() as Promise<ApiResponse<StallPhoto[]>>;
}

export async function getAllStallPhotos(stallId: string): Promise<ApiResponse<StallPhoto[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/${stallId}/photos/all`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<StallPhoto[]>>;
}

export async function addStallPhoto(stallId: string, data: { url: string; caption?: string; photoType?: string }): Promise<ApiResponse<StallPhoto>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/${stallId}/photos`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<StallPhoto>>;
}

export async function approvePhoto(photoId: string): Promise<ApiResponse<StallPhoto>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/photos/${photoId}/approve`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<StallPhoto>>;
}

export async function deletePhoto(photoId: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/photos/${photoId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
}

// ============================================
// Signature Dishes
// ============================================
export async function getSignatureDishes(stallId: string): Promise<ApiResponse<SignatureDish[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/${stallId}/dishes`);
  return res.json() as Promise<ApiResponse<SignatureDish[]>>;
}

export async function recommendDish(dishId: string): Promise<ApiResponse<SignatureDish>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/dishes/${dishId}/recommend`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<SignatureDish>>;
}

// ============================================
// Reviews
// ============================================
export async function getStallReviews(stallId: string, sortBy?: string): Promise<ApiResponse<ReviewWithUser[]>> {
  const query = sortBy ? `?sortBy=${sortBy}` : '';
  const res = await fetch(`${API_BASE_URL}/api/stalls/${stallId}/reviews${query}`);
  return res.json() as Promise<ApiResponse<ReviewWithUser[]>>;
}

export async function createReview(stallId: string, data: { rating: number; content?: string; tags?: string[]; photos?: string[] }): Promise<ApiResponse<Review>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/${stallId}/reviews`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<Review>>;
}

export async function likeReview(reviewId: string): Promise<ApiResponse<Review>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/reviews/${reviewId}/like`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<Review>>;
}

export async function replyToReview(reviewId: string, reply: string): Promise<ApiResponse<Review>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/reviews/${reviewId}/reply`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ reply }),
  });
  return res.json() as Promise<ApiResponse<Review>>;
}

export async function pinReview(reviewId: string, isPinned: boolean): Promise<ApiResponse<Review>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/reviews/${reviewId}/pin`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ isPinned }),
  });
  return res.json() as Promise<ApiResponse<Review>>;
}

export async function getMyReviews(): Promise<ApiResponse<ReviewWithStall[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/my-reviews`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<ReviewWithStall[]>>;
}

// ============================================
// User Preferences
// ============================================
export async function getUserPreferences(): Promise<ApiResponse<UserPreference>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/preferences`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<UserPreference>>;
}

export async function saveUserPreferences(data: Partial<UserPreference>): Promise<ApiResponse<UserPreference>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/preferences`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<UserPreference>>;
}

// ============================================
// User Favorites
// ============================================
export interface FavoriteWithStall {
  stall: Stall;
  favoriteId: string;
  favoritedAt: string;
}

export async function getUserFavorites(): Promise<ApiResponse<FavoriteWithStall[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/favorites`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<FavoriteWithStall[]>>;
}

export async function getUserFavoriteIds(): Promise<ApiResponse<string[]>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/favorites/ids`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<string[]>>;
}

export async function addFavorite(stallId: string): Promise<ApiResponse<any>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/favorites/${stallId}`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<any>>;
}

export async function removeFavorite(stallId: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${API_BASE_URL}/api/stalls/user/favorites/${stallId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
}

// ============================================
// Admin Photo Management
// ============================================
export async function adminGetStallPhotos(stallId: string): Promise<ApiResponse<StallPhoto[]>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls/${stallId}/photos`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<StallPhoto[]>>;
}

export async function adminApprovePhoto(photoId: string): Promise<ApiResponse<StallPhoto>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls/photos/${photoId}/approve`, {
    method: 'PUT',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<StallPhoto>>;
}

export async function adminDeletePhoto(photoId: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls/photos/${photoId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
}

export async function adminUpdatePhoto(photoId: string, data: { caption?: string; photoType?: string; sortOrder?: number }): Promise<ApiResponse<StallPhoto>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls/photos/${photoId}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<StallPhoto>>;
}
export async function getCurrentUser(): Promise<ApiResponse<User>> {
  const res = await fetch(`${API_BASE_URL}/api/auth/me`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<User>>;
}

// ============================================
// Admin API
// ============================================

// User Management
export async function adminGetAllUsers(): Promise<ApiResponse<User[]>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/users`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<User[]>>;
}

export async function adminGetUserById(id: string): Promise<ApiResponse<User>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/users/${id}`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<User>>;
}

export async function adminUpdateUser(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/users/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<User>>;
}

export async function adminDeleteUser(id: string): Promise<ApiResponse<null>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/users/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  return res.json() as Promise<ApiResponse<null>>;
}

// Stall Management
export async function adminGetAllStalls(): Promise<ApiResponse<Stall[]>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<Stall[]>>;
}

export async function adminGetStallById(id: string): Promise<ApiResponse<Stall>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls/${id}`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<Stall>>;
}

export async function adminCreateStall(data: Partial<Stall>): Promise<ApiResponse<Stall>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<Stall>>;
}

export async function adminUpdateStall(id: string, data: Partial<Stall>): Promise<ApiResponse<Stall>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/stalls/${id}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return res.json() as Promise<ApiResponse<Stall>>;
}

export async function adminGetAllCanteens(): Promise<ApiResponse<Canteen[]>> {
  const res = await fetch(`${API_BASE_URL}/api/admin/canteens`, { headers: getAuthHeaders() });
  return res.json() as Promise<ApiResponse<Canteen[]>>;
}

