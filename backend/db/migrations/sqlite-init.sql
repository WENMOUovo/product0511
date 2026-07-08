CREATE TABLE IF NOT EXISTS "Users" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL UNIQUE,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'student',
    "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS "Users_email_unique" ON "Users"("email");

CREATE TABLE IF NOT EXISTS "Uploads" (
    "id" TEXT PRIMARY KEY NOT NULL,
    "file_name" TEXT NOT NULL,
    "file_size" INTEGER NOT NULL,
    "file_type" TEXT NOT NULL,
    "s3_key" TEXT NOT NULL,
    "s3_url" TEXT NOT NULL,
    "upload_id" TEXT,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "Canteens" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "name" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "floors" INTEGER NOT NULL DEFAULT 1,
  "total_seats" INTEGER NOT NULL DEFAULT 0,
  "description" TEXT,
  "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "Stalls" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "canteen_id" TEXT NOT NULL,
  "owner_id" TEXT,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "cuisine" TEXT NOT NULL,
  "floor" INTEGER NOT NULL DEFAULT 1,
  "zone" TEXT,
  "price_min" REAL NOT NULL DEFAULT 5,
  "price_max" REAL NOT NULL DEFAULT 30,
  "spice_level" TEXT NOT NULL DEFAULT 'mild',
  "tags" TEXT,
  "features" TEXT,
  "business_hours_weekday" TEXT,
  "business_hours_weekend" TEXT,
  "is_open" INTEGER NOT NULL DEFAULT 1,
  "is_staff_window" INTEGER NOT NULL DEFAULT 0,
  "seat_capacity" INTEGER DEFAULT 0,
  "distance_meters" INTEGER DEFAULT 0,
  "cover_image" TEXT,
  "avg_rating" REAL DEFAULT 0,
  "review_count" INTEGER DEFAULT 0,
  "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updated_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "StallPhotos" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "stall_id" TEXT NOT NULL,
  "uploaded_by" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "caption" TEXT,
  "photo_type" TEXT NOT NULL DEFAULT 'general',
  "sort_order" INTEGER DEFAULT 0,
  "is_approved" INTEGER NOT NULL DEFAULT 0,
  "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "SignatureDishes" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "stall_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "image_url" TEXT,
  "recommend_count" INTEGER NOT NULL DEFAULT 0,
  "keywords" TEXT,
  "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "Reviews" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "stall_id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "content" TEXT,
  "tags" TEXT,
  "photos" TEXT,
  "likes" INTEGER NOT NULL DEFAULT 0,
  "is_pinned" INTEGER NOT NULL DEFAULT 0,
  "owner_reply" TEXT,
  "owner_reply_at" TEXT,
  "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL,
  "updated_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "UserPreferences" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "user_id" TEXT NOT NULL UNIQUE,
  "spice_level" TEXT DEFAULT 'none',
  "avoid_foods" TEXT,
  "budget_min" REAL DEFAULT 0,
  "budget_max" REAL DEFAULT 50,
  "preferred_cuisines" TEXT,
  "updated_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS "UserFavorites" (
  "id" TEXT PRIMARY KEY NOT NULL,
  "user_id" TEXT NOT NULL,
  "stall_id" TEXT NOT NULL,
  "created_at" TEXT DEFAULT CURRENT_TIMESTAMP NOT NULL
);
