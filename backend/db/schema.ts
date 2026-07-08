import { pgTable, text, timestamp, integer, decimal, boolean } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { createInsertSchema } from 'drizzle-zod';
import { z } from 'zod';

// ============================================
// Users Table
// ============================================
export const users = pgTable('Users', {
  id: text('id')
    .primaryKey()
    .default(sql`gen_random_uuid()`)
    .notNull(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('student'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users, {
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['student', 'staff', 'owner', 'admin']).optional(),
});

export const updateUserSchema = insertUserSchema.partial();
export const loginUserSchema = insertUserSchema.pick({ email: true, password: true });
export const signupUserSchema = insertUserSchema
  .extend({ confirmPassword: z.string().min(6, 'Confirm password must be at least 6 characters') })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type SignupUserInput = z.infer<typeof signupUserSchema>;

// ============================================
// Canteens Table
// ============================================
export const canteens = pgTable('Canteens', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  name: text('name').notNull(),
  location: text('location').notNull(),
  floors: integer('floors').notNull().default(1),
  totalSeats: integer('total_seats').notNull().default(0),
  description: text('description'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertCanteenSchema = createInsertSchema(canteens, {
  name: z.string().min(1),
  location: z.string().min(1),
  floors: z.coerce.number().int().positive().optional(),
  totalSeats: z.coerce.number().int().nonnegative().optional(),
});

export type Canteen = typeof canteens.$inferSelect;
export type InsertCanteen = typeof canteens.$inferInsert;

// ============================================
// Stalls Table
// ============================================
export const stalls = pgTable('Stalls', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  canteenId: text('canteen_id').notNull(),
  ownerId: text('owner_id'),
  name: text('name').notNull(),
  description: text('description'),
  cuisine: text('cuisine').notNull(),
  floor: integer('floor').notNull().default(1),
  zone: text('zone'),
  priceMin: decimal('price_min', { precision: 10, scale: 2 }).notNull().default('5'),
  priceMax: decimal('price_max', { precision: 10, scale: 2 }).notNull().default('30'),
  spiceLevel: text('spice_level').notNull().default('mild'),
  tags: text('tags').array(),
  features: text('features').array(),
  businessHoursWeekday: text('business_hours_weekday'),
  businessHoursWeekend: text('business_hours_weekend'),
  isOpen: boolean('is_open').notNull().default(true),
  isStaffWindow: boolean('is_staff_window').notNull().default(false),
  seatCapacity: integer('seat_capacity').default(0),
  distanceMeters: integer('distance_meters').default(0),
  coverImage: text('cover_image'),
  avgRating: decimal('avg_rating', { precision: 3, scale: 1 }).default('0'),
  reviewCount: integer('review_count').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertStallSchema = createInsertSchema(stalls, {
  name: z.string().min(1),
  cuisine: z.string().min(1),
  floor: z.coerce.number().int().positive().optional(),
  priceMin: z.coerce.string().optional(),
  priceMax: z.coerce.string().optional(),
  spiceLevel: z.enum(['none', 'mild', 'medium', 'hot', 'extra_hot']).optional(),
  tags: z.array(z.string()).optional(),
  features: z.array(z.string()).optional(),
  avgRating: z.coerce.string().optional(),
});

export const updateStallSchema = insertStallSchema.partial();

export type Stall = typeof stalls.$inferSelect;
export type InsertStall = typeof stalls.$inferInsert;

// ============================================
// Stall Photos Table
// ============================================
export const stallPhotos = pgTable('StallPhotos', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  stallId: text('stall_id').notNull(),
  uploadedBy: text('uploaded_by').notNull(),
  url: text('url').notNull(),
  caption: text('caption'),
  photoType: text('photo_type').notNull().default('general'),
  sortOrder: integer('sort_order').default(0),
  isApproved: boolean('is_approved').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertStallPhotoSchema = createInsertSchema(stallPhotos, {
  url: z.string().url(),
  photoType: z.enum(['storefront', 'dining_area', 'signature_dish', 'general']).optional(),
  sortOrder: z.coerce.number().int().nonnegative().optional(),
});

export type StallPhoto = typeof stallPhotos.$inferSelect;
export type InsertStallPhoto = typeof stallPhotos.$inferInsert;

// ============================================
// Signature Dishes Table
// ============================================
export const signatureDishes = pgTable('SignatureDishes', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  stallId: text('stall_id').notNull(),
  name: text('name').notNull(),
  description: text('description'),
  imageUrl: text('image_url'),
  recommendCount: integer('recommend_count').notNull().default(0),
  keywords: text('keywords').array(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertSignatureDishSchema = createInsertSchema(signatureDishes, {
  name: z.string().min(1),
  recommendCount: z.coerce.number().int().nonnegative().optional(),
  keywords: z.array(z.string()).optional(),
});

export type SignatureDish = typeof signatureDishes.$inferSelect;
export type InsertSignatureDish = typeof signatureDishes.$inferInsert;

// ============================================
// Reviews Table
// ============================================
export const reviews = pgTable('Reviews', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  stallId: text('stall_id').notNull(),
  userId: text('user_id').notNull(),
  rating: integer('rating').notNull(),
  content: text('content'),
  tags: text('tags'),
  photos: text('photos'),
  likes: integer('likes').notNull().default(0),
  isPinned: boolean('is_pinned').notNull().default(false),
  ownerReply: text('owner_reply'),
  ownerReplyAt: timestamp('owner_reply_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertReviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  content: z.string().optional(),
  tags: z.array(z.string()).optional(),
  photos: z.array(z.string()).optional(),
});

export const updateReviewSchema = insertReviewSchema.partial();

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// ============================================
// User Preferences Table
// ============================================
export const userPreferences = pgTable('UserPreferences', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  userId: text('user_id').notNull().unique(),
  spiceLevel: text('spice_level').default('none'),
  avoidFoods: text('avoid_foods').array(),
  budgetMin: decimal('budget_min', { precision: 10, scale: 2 }).default('0'),
  budgetMax: decimal('budget_max', { precision: 10, scale: 2 }).default('50'),
  preferredCuisines: text('preferred_cuisines').array(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUserPreferenceSchema = createInsertSchema(userPreferences, {
  spiceLevel: z.enum(['none', 'mild', 'medium', 'hot', 'extra_hot']).optional(),
  avoidFoods: z.array(z.string()).optional(),
  budgetMin: z.coerce.string().optional(),
  budgetMax: z.coerce.string().optional(),
  preferredCuisines: z.array(z.string()).optional(),
});

export const updateUserPreferenceSchema = insertUserPreferenceSchema.partial();

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

// ============================================
// User Favorites Table
// ============================================
export const userFavorites = pgTable('UserFavorites', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  userId: text('user_id').notNull(),
  stallId: text('stall_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const insertUserFavoriteSchema = createInsertSchema(userFavorites);

export type UserFavorite = typeof userFavorites.$inferSelect;
export type InsertUserFavorite = typeof userFavorites.$inferInsert;

// ============================================
// Uploads Table
// ============================================
export const uploads = pgTable('Uploads', {
  id: text('id').primaryKey().default(sql`gen_random_uuid()`).notNull(),
  fileName: text('file_name').notNull(),
  fileSize: integer('file_size').notNull(),
  fileType: text('file_type').notNull(),
  s3Key: text('s3_key').notNull(),
  s3Url: text('s3_url').notNull(),
  uploadId: text('upload_id'),
  status: text('status').notNull().default('pending'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const insertUploadSchema = createInsertSchema(uploads, {
  fileName: z.string().min(1, 'File name is required'),
  fileSize: z.number().int().positive('File size must be positive'),
  fileType: z.string().min(1, 'File type is required'),
  s3Key: z.string().min(1, 'S3 key is required'),
  s3Url: z.string().url('Invalid S3 URL'),
  uploadId: z.string().optional(),
  status: z.enum(['pending', 'uploading', 'completed', 'failed']).optional(),
});

export const updateUploadSchema = insertUploadSchema.partial();

export type Upload = typeof uploads.$inferSelect;
export type InsertUpload = typeof uploads.$inferInsert;
