-- Migration: Add Canteens, Stalls, StallPhotos, SignatureDishes, Reviews, UserPreferences tables

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Add role column to Users if not exists
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'Users' AND column_name = 'role'
  ) THEN
    ALTER TABLE "Users" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'student';
  END IF;
END $$;

-- Canteens
CREATE TABLE IF NOT EXISTS "Canteens" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "name" TEXT NOT NULL,
  "location" TEXT NOT NULL,
  "floors" INTEGER NOT NULL DEFAULT 1,
  "total_seats" INTEGER NOT NULL DEFAULT 0,
  "description" TEXT,
  "created_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Stalls
CREATE TABLE IF NOT EXISTS "Stalls" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "canteen_id" TEXT NOT NULL,
  "owner_id" TEXT,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "cuisine" TEXT NOT NULL,
  "floor" INTEGER NOT NULL DEFAULT 1,
  "zone" TEXT,
  "price_min" DECIMAL(10,2) NOT NULL DEFAULT 5,
  "price_max" DECIMAL(10,2) NOT NULL DEFAULT 30,
  "spice_level" TEXT NOT NULL DEFAULT 'mild',
  "tags" TEXT[],
  "features" TEXT[],
  "business_hours_weekday" TEXT,
  "business_hours_weekend" TEXT,
  "is_open" BOOLEAN NOT NULL DEFAULT TRUE,
  "is_staff_window" BOOLEAN NOT NULL DEFAULT FALSE,
  "seat_capacity" INTEGER DEFAULT 0,
  "distance_meters" INTEGER DEFAULT 0,
  "cover_image" TEXT,
  "avg_rating" DECIMAL(3,1) DEFAULT 0,
  "review_count" INTEGER DEFAULT 0,
  "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- StallPhotos
CREATE TABLE IF NOT EXISTS "StallPhotos" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "stall_id" TEXT NOT NULL,
  "uploaded_by" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "caption" TEXT,
  "photo_type" TEXT NOT NULL DEFAULT 'general',
  "sort_order" INTEGER DEFAULT 0,
  "is_approved" BOOLEAN NOT NULL DEFAULT FALSE,
  "created_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- SignatureDishes
CREATE TABLE IF NOT EXISTS "SignatureDishes" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "stall_id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "image_url" TEXT,
  "recommend_count" INTEGER NOT NULL DEFAULT 0,
  "keywords" TEXT[],
  "created_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Reviews
CREATE TABLE IF NOT EXISTS "Reviews" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "stall_id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "rating" INTEGER NOT NULL,
  "content" TEXT,
  "tags" TEXT[],
  "photos" TEXT[],
  "likes" INTEGER NOT NULL DEFAULT 0,
  "is_pinned" BOOLEAN NOT NULL DEFAULT FALSE,
  "owner_reply" TEXT,
  "owner_reply_at" TIMESTAMP,
  "created_at" TIMESTAMP DEFAULT NOW() NOT NULL,
  "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- UserPreferences
CREATE TABLE IF NOT EXISTS "UserPreferences" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "user_id" TEXT NOT NULL UNIQUE,
  "spice_level" TEXT DEFAULT 'none',
  "avoid_foods" TEXT[],
  "budget_min" DECIMAL(10,2) DEFAULT 0,
  "budget_max" DECIMAL(10,2) DEFAULT 50,
  "preferred_cuisines" TEXT[],
  "updated_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- UserFavorites
CREATE TABLE IF NOT EXISTS "UserFavorites" (
  "id" TEXT PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
  "user_id" TEXT NOT NULL,
  "stall_id" TEXT NOT NULL,
  "created_at" TIMESTAMP DEFAULT NOW() NOT NULL
);

-- Seed Canteens
INSERT INTO "Canteens" ("id", "name", "location", "floors", "total_seats", "description")
VALUES
  ('canteen-1', '沁园食堂', '校园中心区', 3, 500, '校园最大食堂，档口种类丰富，共三层'),
  ('canteen-2', '润园食堂', '教学楼东侧', 3, 450, '环境安静，教职工专区，共三层'),
  ('canteen-3', '泽园食堂', '宿舍区南门', 3, 200, '靠近宿舍，早餐丰富，共三层'),
  ('canteen-4', '澄园食堂', '体育馆北侧', 3, 280, '轻食与夜宵为主，靠近运动场，共三层')
ON CONFLICT ("id") DO NOTHING;

-- Seed Stalls
INSERT INTO "Stalls" ("id", "canteen_id", "name", "description", "cuisine", "floor", "zone", "price_min", "price_max", "spice_level", "tags", "features", "business_hours_weekday", "business_hours_weekend", "is_open", "is_staff_window", "seat_capacity", "distance_meters", "cover_image", "avg_rating", "review_count")
VALUES
  ('stall-105', 'canteen-1', '快餐', '中式快餐，方便快捷', '快餐', 1, 'A区', 10, 18, 'none', ARRAY['快餐','便捷'], ARRAY['快捷','实惠'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 50, 45, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.0, 65),
  ('stall-106', 'canteen-1', '麻辣烫', '自选麻辣烫，食材丰富', '麻辣烫', 1, 'B区', 12, 28, 'medium', ARRAY['麻辣烫','自选'], ARRAY['食材丰富','辣度可选'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 45, 50, 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=600&q=80', 4.3, 72),
  ('stall-107', 'canteen-1', '酷堡王', '特色汉堡套餐', '汉堡', 1, 'C区', 12, 22, 'none', ARRAY['汉堡','套餐'], ARRAY['口味多样','快捷'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 55, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.3, 42),
  ('stall-108', 'canteen-1', '烤鸭', '北京烤鸭', '烤鸭', 1, 'D区', 18, 32, 'none', ARRAY['烤鸭','北京风味'], ARRAY['皮脆','肉嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 60, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.6, 46),
  ('stall-109', 'canteen-1', '炒饭', '各种口味炒饭', '炒饭', 1, 'E区', 8, 16, 'mild', ARRAY['炒饭','多种口味'], ARRAY['快捷','实惠'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 30, 65, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.1, 48),
  ('stall-110', 'canteen-1', '烤盘饭', '特色烤盘饭', '快餐', 1, 'F区', 12, 22, 'medium', ARRAY['烤盘饭','特色'], ARRAY['香气十足','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 70, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.5, 53),
  ('stall-111', 'canteen-1', '蜜雪冰城', '全国连锁饮品店', '饮品', 1, 'G区', 6, 15, 'none', ARRAY['奶茶','果茶','冰淇淋'], ARRAY['性价比高','品种丰富'], '10:00-22:00', '10:00-22:00', TRUE, FALSE, 25, 75, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.3, 89),
  ('stall-112', 'canteen-1', '馄饨面', '手工馄饨配面条', '面食', 1, 'H区', 10, 18, 'none', ARRAY['馄饨','面食'], ARRAY['鲜美','手工'], '07:00-13:30 / 16:30-19:30', '07:30-13:30', TRUE, FALSE, 35, 80, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 44),
  ('stall-113', 'canteen-1', '米线', '云南米线', '米线', 1, 'I区', 12, 20, 'mild', ARRAY['米线','云南'], ARRAY['汤鲜','料足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 32, 85, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 49),
  ('stall-114', 'canteen-1', '库迪咖啡', '新兴咖啡品牌', '饮品', 1, 'J区', 10, 22, 'none', ARRAY['咖啡','创意饮品'], ARRAY['创意十足','价格亲民'], '08:30-20:30', '09:00-19:30', TRUE, FALSE, 35, 90, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80', 4.2, 76),
  ('stall-115', 'canteen-1', '湘记米线', '湖南风味米线', '米线', 1, 'K区', 12, 22, 'hot', ARRAY['米线','湖南风味','辣'], ARRAY['酸辣','正宗'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 95, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 52),
  ('stall-116', 'canteen-1', '塔斯汀', '中国汉堡', '汉堡', 2, '二层A区', 12, 22, 'none', ARRAY['汉堡','中国风'], ARRAY['特色','性价比高'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 100, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.4, 56),
  ('stall-117', 'canteen-1', '风味小炒', '特色小炒', '小炒', 2, '二层B区', 15, 28, 'medium', ARRAY['小炒','特色'], ARRAY['入味','香气'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 105, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 47),
  ('stall-118', 'canteen-1', '快餐', '中式快餐', '快餐', 2, '二层C区', 10, 18, 'none', ARRAY['快餐','便捷'], ARRAY['快捷','实惠'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 45, 110, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.2, 58),
  ('stall-119', 'canteen-1', '减脂餐', '健康减脂餐', '轻食', 2, '二层D区', 18, 32, 'none', ARRAY['健康','低脂'], ARRAY['低卡','营养'], '10:30-20:30', '11:00-20:00', TRUE, FALSE, 35, 115, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.6, 41),
  ('stall-120', 'canteen-1', '烤冷面', '外酥内嫩烤冷面', '小吃', 2, '二层E区', 10, 18, 'mild', ARRAY['烤冷面','小吃'], ARRAY['酱香','外酥内嫩'], '10:30-13:30 / 16:00-19:30', '11:00-14:00', TRUE, FALSE, 30, 120, 'https://images.unsplash.com/photo-1604909052743-6d5c2f07d6e0?w=600&q=80', 4.4, 49),
  ('stall-121', 'canteen-1', '鸡排饭', '香酥鸡排饭', '快餐', 2, '二层F区', 14, 24, 'none', ARRAY['鸡排','饭'], ARRAY['香酥','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 125, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.5, 52),
  ('stall-122', 'canteen-1', '干锅焖饭', '特色干锅焖饭', '快餐', 2, '二层G区', 15, 26, 'medium', ARRAY['干锅','焖饭'], ARRAY['入味','香气'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 130, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.4, 45),
  ('stall-123', 'canteen-1', '东北盒饭', '东北特色盒饭', '快餐', 2, '二层H区', 12, 22, 'mild', ARRAY['东北','盒饭'], ARRAY['份量足','实惠'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 135, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.3, 48),
  ('stall-124', 'canteen-1', '黄焖鸡', '正宗黄焖鸡', '盖浇饭', 2, '二层I区', 15, 22, 'mild', ARRAY['黄焖鸡','盖浇饭'], ARRAY['香浓','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 140, 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=600&q=80', 4.4, 47),
  ('stall-125', 'canteen-1', '猪肚鸡', '广东猪肚鸡', '汤', 2, '二层J区', 20, 35, 'none', ARRAY['猪肚鸡','广东风味'], ARRAY['滋补','汤鲜'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 45, 145, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 38),
  ('stall-126', 'canteen-1', '烤鸡焖面', '特色烤鸡焖面', '面食', 2, '二层K区', 14, 24, 'medium', ARRAY['烤鸡','焖面'], ARRAY['入味','劲道'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 150, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80', 4.5, 43),
  ('stall-127', 'canteen-1', '牛肉汤', '滋补牛肉汤', '汤', 2, '二层L区', 14, 24, 'mild', ARRAY['牛肉汤','滋补'], ARRAY['汤鲜','营养'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 38, 155, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 46),
  ('stall-128', 'canteen-1', '麻辣香锅', '自选麻辣香锅', '香锅', 2, '二层M区', 16, 32, 'hot', ARRAY['麻辣香锅','自选'], ARRAY['麻辣','食材丰富'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 160, 'https://images.unsplash.com/photo-1604908177066-ff0fcb0e2e2f?w=600&q=80', 4.5, 53),
  ('stall-129', 'canteen-1', '砂锅', '特色砂锅', '砂锅', 2, '二层N区', 14, 26, 'mild', ARRAY['砂锅','特色'], ARRAY['香浓','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 165, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 45),
  ('stall-130', 'canteen-1', '烤盘饭', '风味烤盘饭', '快餐', 2, '二层O区', 12, 22, 'medium', ARRAY['烤盘饭','风味'], ARRAY['香气十足','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 170, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.5, 49),
  ('stall-131', 'canteen-1', '猪肚鸡', '猪肚鸡煲', '汤', 3, '三层A区', 20, 35, 'none', ARRAY['猪肚鸡','煲'], ARRAY['滋补','汤鲜'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 45, 175, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 39),
  ('stall-132', 'canteen-1', '辣椒炒肉', '农家辣椒炒肉', '小炒', 3, '三层B区', 14, 26, 'hot', ARRAY['辣椒炒肉','农家'], ARRAY['香辣','下饭'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 180, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 52),
  ('stall-133', 'canteen-1', '兰州拉面', '正宗兰州拉面', '面食', 3, '三层C区', 10, 18, 'mild', ARRAY['拉面','正宗'], ARRAY['汤清','面劲道'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 38, 185, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.4, 56),
  ('stall-71', 'canteen-2', '辣椒炒肉', '农家辣椒炒肉，香辣下饭', '小炒', 1, 'A区', 14, 26, 'hot', ARRAY['辣椒炒肉','农家'], ARRAY['香辣','下饭'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 130, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 52),
  ('stall-72', 'canteen-2', '土豆泥拌饭', '香浓土豆泥配米饭', '快餐', 1, 'B区', 12, 22, 'none', ARRAY['土豆泥','拌饭'], ARRAY['香浓','口感丰富'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 135, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.3, 41),
  ('stall-73', 'canteen-2', '黄焖鸡米饭', '正宗黄焖鸡，香浓入味', '盖浇饭', 1, 'C区', 15, 22, 'mild', ARRAY['黄焖鸡','盖浇饭'], ARRAY['份量足','性价比高'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 140, 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=600&q=80', 4.4, 47),
  ('stall-74', 'canteen-2', '酸菜鱼', '酸香开胃酸菜鱼', '川菜', 1, 'D区', 18, 32, 'medium', ARRAY['酸菜鱼','川菜'], ARRAY['酸香','开胃'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 145, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 53),
  ('stall-75', 'canteen-2', '柳州米线', '柳州风味米线', '米线', 1, 'E区', 12, 20, 'hot', ARRAY['米线','柳州风味'], ARRAY['酸辣','正宗'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 150, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 48),
  ('stall-76', 'canteen-2', '烤鸭拌饭', '北京烤鸭配米饭', '快餐', 1, 'F区', 16, 28, 'none', ARRAY['烤鸭','拌饭'], ARRAY['皮脆','肉嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 155, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 45),
  ('stall-77', 'canteen-2', '芋圆世家', '手工芋圆甜品', '甜品', 1, 'G区', 10, 20, 'none', ARRAY['芋圆','甜品'], ARRAY['Q弹','香甜'], '10:00-22:00', '10:00-22:00', TRUE, FALSE, 30, 160, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.5, 56),
  ('stall-78', 'canteen-2', '羊杂面', '正宗羊杂面', '面食', 1, 'H区', 14, 24, 'mild', ARRAY['羊杂面','面食'], ARRAY['汤鲜','料足'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 38, 165, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.4, 42),
  ('stall-79', 'canteen-2', '糖水粥铺', '各种糖水粥品', '粥', 1, 'I区', 8, 16, 'none', ARRAY['糖水','粥'], ARRAY['清淡','养生'], '06:30-10:00 / 16:30-19:30', '07:00-10:30', TRUE, FALSE, 32, 170, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.3, 47),
  ('stall-80', 'canteen-2', '酱香饼', '香酥酱香饼', '小吃', 1, 'J区', 6, 12, 'mild', ARRAY['酱香饼','小吃'], ARRAY['香酥','实惠'], '07:00-13:30 / 16:30-19:30', '07:30-13:30', TRUE, FALSE, 25, 175, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', 4.4, 58),
  ('stall-81', 'canteen-2', '馄饨', '手工馄饨', '小吃', 1, 'K区', 10, 18, 'none', ARRAY['馄饨','手工'], ARRAY['鲜美','皮薄'], '07:00-13:30 / 16:30-19:30', '07:30-13:30', TRUE, FALSE, 30, 180, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 44),
  ('stall-82', 'canteen-2', '浓汁烧', '香浓酱汁烧菜', '快餐', 1, 'L区', 14, 24, 'medium', ARRAY['浓汁烧','快餐'], ARRAY['香浓','下饭'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 185, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 46),
  ('stall-83', 'canteen-2', '7分甜', '网红水果茶', '饮品', 1, 'M区', 10, 22, 'none', ARRAY['水果茶','网红'], ARRAY['清新','口味多样'], '10:00-22:00', '10:00-22:00', TRUE, FALSE, 25, 190, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.5, 62),
  ('stall-84', 'canteen-2', '过桥米线', '云南过桥米线', '米线', 1, 'N区', 14, 26, 'mild', ARRAY['过桥米线','云南'], ARRAY['汤鲜','料足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 195, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 49),
  ('stall-85', 'canteen-2', '油泼面', '陕西油泼面', '面食', 1, 'O区', 12, 20, 'hot', ARRAY['油泼面','面食'], ARRAY['香辣','劲道'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 200, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 51),
  ('stall-86', 'canteen-2', '手打虾滑', '新鲜手打虾滑', '小吃', 2, '二层A区', 16, 28, 'none', ARRAY['虾滑','新鲜'], ARRAY['Q弹','鲜美'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 205, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 54),
  ('stall-87', 'canteen-2', '烤肉拌饭', '炭火烤肉饭', '快餐', 2, '二层B区', 16, 28, 'medium', ARRAY['烤肉','拌饭'], ARRAY['香气十足','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 210, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.5, 48),
  ('stall-88', 'canteen-2', '馄饨', '鸡汤馄饨', '小吃', 2, '二层C区', 10, 18, 'none', ARRAY['馄饨','鸡汤'], ARRAY['鲜美','清淡'], '07:00-13:30 / 16:30-19:30', '07:30-13:30', TRUE, FALSE, 32, 215, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 43),
  ('stall-89', 'canteen-2', '锅贴', '香脆锅贴', '小吃', 2, '二层D区', 10, 18, 'mild', ARRAY['锅贴','香脆'], ARRAY['外酥里嫩','鲜香'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 30, 220, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', 4.5, 47),
  ('stall-90', 'canteen-2', '重庆小面', '正宗重庆小面', '面食', 2, '二层E区', 10, 18, 'hot', ARRAY['小面','重庆'], ARRAY['香辣','劲道'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 225, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 52),
  ('stall-91', 'canteen-2', '粉丝汤', '鲜美粉丝汤', '汤', 2, '二层F区', 10, 16, 'none', ARRAY['粉丝汤','鲜美'], ARRAY['清淡','暖胃'], '07:00-13:30 / 16:30-19:30', '07:30-13:30', TRUE, FALSE, 30, 230, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.3, 44),
  ('stall-92', 'canteen-2', '牛肉拉面', '正宗牛肉拉面', '面食', 2, '二层G区', 12, 20, 'mild', ARRAY['拉面','牛肉'], ARRAY['汤清','面劲道'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 38, 235, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.5, 49),
  ('stall-93', 'canteen-2', '港式砂锅粥', '正宗港式砂锅粥', '粥', 3, '三层A区', 18, 32, 'none', ARRAY['砂锅粥','港式'], ARRAY['绵密','养生'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 45, 240, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.6, 38),
  ('stall-94', 'canteen-2', '瓦香鸡', '云南瓦香鸡', '小炒', 3, '三层B区', 15, 26, 'medium', ARRAY['瓦香鸡','云南'], ARRAY['香辣','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 245, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80', 4.5, 45),
  ('stall-95', 'canteen-2', '炸鸡', '脆皮炸鸡', '小吃', 3, '三层C区', 12, 22, 'none', ARRAY['炸鸡','脆皮'], ARRAY['外酥里嫩','人气'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 250, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.4, 56),
  ('stall-96', 'canteen-2', '面包', '新鲜面包糕点', '甜品', 3, '三层D区', 8, 16, 'none', ARRAY['面包','糕点'], ARRAY['新鲜','种类多'], '07:00-20:00', '08:00-19:00', TRUE, FALSE, 25, 255, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.3, 42),
  ('stall-97', 'canteen-2', '酥肉小锅', '酥脆小酥肉', '小吃', 3, '三层E区', 14, 24, 'mild', ARRAY['酥肉','小锅'], ARRAY['酥脆','香嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 260, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', 4.5, 48),
  ('stall-98', 'canteen-2', '麻辣香锅', '自选麻辣香锅', '香锅', 3, '三层F区', 16, 32, 'hot', ARRAY['麻辣香锅','自选'], ARRAY['麻辣','食材丰富'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 265, 'https://images.unsplash.com/photo-1604908177066-ff0fcb0e2e2f?w=600&q=80', 4.5, 53),
  ('stall-99', 'canteen-2', '脆皮烤鸭', '北京脆皮烤鸭', '烤鸭', 3, '三层G区', 20, 35, 'none', ARRAY['烤鸭','脆皮'], ARRAY['皮脆','肉嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 270, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.6, 46),
  ('stall-100', 'canteen-2', '烤冷面', '外酥内嫩烤冷面', '小吃', 3, '三层H区', 10, 18, 'mild', ARRAY['烤冷面','小吃'], ARRAY['酱香','外酥内嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 30, 275, 'https://images.unsplash.com/photo-1604909052743-6d5c2f07d6e0?w=600&q=80', 4.4, 49),
  ('stall-101', 'canteen-2', '烧烤', '炭火烧烤', '烧烤', 3, '三层I区', 15, 28, 'medium', ARRAY['烧烤','炭火'], ARRAY['香气十足','深夜食堂'], '17:00-23:00', '17:00-23:00', TRUE, FALSE, 40, 280, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.3, 51),
  ('stall-102', 'canteen-2', '猪脚饭', '广式猪脚饭', '快餐', 3, '三层J区', 16, 28, 'none', ARRAY['猪脚饭','广式'], ARRAY['软烂','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 285, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 45),
  ('stall-103', 'canteen-2', '牛肉面', '红烧牛肉面', '面食', 3, '三层K区', 12, 22, 'mild', ARRAY['牛肉面','红烧'], ARRAY['香浓','面劲道'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 290, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.5, 47),
  ('stall-104', 'canteen-2', '石锅饭', '韩式石锅饭', '快餐', 3, '三层L区', 15, 26, 'medium', ARRAY['石锅饭','韩式'], ARRAY['锅巴香','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 295, 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=600&q=80', 4.4, 43),
  ('stall-7', 'canteen-3', '牛肉面', '正宗牛肉面，汤清味鲜', '面食', 1, 'A区', 10, 20, 'mild', ARRAY['牛肉面','面食'], ARRAY['汤清','面劲道'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 40, 120, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.4, 56),
  ('stall-8', 'canteen-3', '咖喱蛋包饭', '日式咖喱配蛋包饭', '咖喱', 1, 'B区', 12, 22, 'mild', ARRAY['咖喱','蛋包饭'], ARRAY['香浓','口感丰富'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 125, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80', 4.3, 38),
  ('stall-14', 'canteen-3', '炸鸡腿', '外酥内嫩炸鸡腿', '小吃', 1, 'C区', 8, 15, 'none', ARRAY['炸鸡腿','小吃'], ARRAY['外酥内嫩','人气'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 30, 130, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', 4.5, 62),
  ('stall-15', 'canteen-3', '油泼面', '陕西风味油泼面', '面食', 1, 'D区', 10, 18, 'hot', ARRAY['油泼面','面食','辣'], ARRAY['香辣','劲道'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 135, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 47),
  ('stall-40', 'canteen-3', '湘菜小炒', '正宗湘菜，香辣可口', '湘菜', 1, 'E区', 15, 28, 'hot', ARRAY['湘菜','小炒','辣'], ARRAY['香辣','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 140, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 52),
  ('stall-41', 'canteen-3', '金陵特色饭', '南京特色美食', '快餐', 1, 'F区', 12, 22, 'none', ARRAY['金陵','特色'], ARRAY['地方特色','实惠'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 145, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 41),
  ('stall-42', 'canteen-3', '烤肉大王', '炭火烤肉饭', '烤肉', 1, 'G区', 18, 32, 'medium', ARRAY['烤肉','饭'], ARRAY['炭火','香气四溢'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 42, 150, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.6, 58),
  ('stall-43', 'canteen-3', '干拌冒菜', '干拌冒菜，麻辣鲜香', '冒菜', 1, 'H区', 12, 26, 'hot', ARRAY['冒菜','干拌','辣'], ARRAY['麻辣','鲜香'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 155, 'https://images.unsplash.com/photo-1604908177066-ff0fcb0e2e2f?w=600&q=80', 4.5, 49),
  ('stall-44', 'canteen-3', '滑蛋饭', '嫩滑滑蛋配米饭', '快餐', 1, 'I区', 10, 18, 'none', ARRAY['滑蛋饭','清淡'], ARRAY['嫩滑','营养'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 32, 160, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.3, 36),
  ('stall-45', 'canteen-3', '鸭血粉丝', '南京鸭血粉丝汤', '小吃', 1, 'J区', 10, 18, 'none', ARRAY['鸭血粉丝','南京特色'], ARRAY['汤鲜','料足'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 35, 165, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 54),
  ('stall-46', 'canteen-3', '小铁锅炒鸡', '铁锅炒鸡，入味鲜香', '小炒', 1, 'K区', 15, 28, 'medium', ARRAY['铁锅炒鸡','小炒'], ARRAY['入味','鲜香'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 170, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80', 4.4, 43),
  ('stall-47', 'canteen-3', '掉渣饼', '香酥掉渣饼', '小吃', 1, 'L区', 6, 12, 'mild', ARRAY['掉渣饼','小吃'], ARRAY['香酥','实惠'], '07:00-13:30 / 16:30-19:30', '07:30-13:30', TRUE, FALSE, 25, 175, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', 4.3, 61),
  ('stall-48', 'canteen-3', '养生粥', '各种养生粥品', '粥', 1, 'M区', 6, 12, 'none', ARRAY['粥','养生'], ARRAY['清淡','养生'], '06:30-10:00 / 16:30-19:30', '07:00-10:30', TRUE, FALSE, 30, 180, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 47),
  ('stall-49', 'canteen-3', '蜜雪冰城', '全国连锁饮品店', '饮品', 1, 'N区', 6, 15, 'none', ARRAY['奶茶','果茶','冰淇淋'], ARRAY['性价比高','品种丰富'], '10:00-22:00', '10:00-22:00', TRUE, FALSE, 20, 185, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.3, 95),
  ('stall-50', 'canteen-3', '烤盘饭', '特色烤盘饭', '快餐', 1, 'O区', 12, 22, 'medium', ARRAY['烤盘饭','特色'], ARRAY['香气十足','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 190, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.5, 53),
  ('stall-51', 'canteen-3', '卤肉饭', '台湾卤肉饭', '快餐', 1, 'P区', 12, 20, 'none', ARRAY['卤肉饭','台湾风味'], ARRAY['香浓','下饭'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 32, 195, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 48),
  ('stall-52', 'canteen-3', '生烫米线', '新鲜食材现烫', '米线', 1, 'Q区', 10, 18, 'mild', ARRAY['米线','生烫','新鲜'], ARRAY['新鲜','快捷'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 30, 200, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 42),
  ('stall-53', 'canteen-3', '老母鸡汤', '滋补老母鸡汤', '汤', 1, 'R区', 12, 24, 'none', ARRAY['鸡汤','滋补'], ARRAY['营养','暖胃'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 35, 205, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 51),
  ('stall-54', 'canteen-3', '烤鸭饭', '北京烤鸭饭', '快餐', 1, 'S区', 18, 30, 'none', ARRAY['烤鸭','北京风味'], ARRAY['皮脆','肉嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 210, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.5, 46),
  ('stall-55', 'canteen-3', '堡中霸', '特色汉堡', '汉堡', 2, '二层A区', 12, 22, 'none', ARRAY['汉堡','快餐'], ARRAY['口味多样','快捷'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 215, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.3, 42),
  ('stall-56', 'canteen-3', '瓦香鸡', '云南瓦香鸡', '小炒', 2, '二层B区', 15, 26, 'medium', ARRAY['瓦香鸡','云南风味'], ARRAY['香辣','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 220, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80', 4.5, 52),
  ('stall-57', 'canteen-3', '小面', '重庆小面', '面食', 2, '二层C区', 10, 18, 'hot', ARRAY['小面','重庆风味','辣'], ARRAY['香辣','劲道'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 32, 225, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 48),
  ('stall-58', 'canteen-3', '猪脚饭', '广式猪脚饭', '快餐', 2, '二层D区', 16, 28, 'none', ARRAY['猪脚饭','广式'], ARRAY['软烂','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 230, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 45),
  ('stall-59', 'canteen-3', '猪肚鸡', '广东猪肚鸡', '汤', 2, '二层E区', 20, 35, 'none', ARRAY['猪肚鸡','广东风味'], ARRAY['滋补','汤鲜'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 45, 235, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 38),
  ('stall-60', 'canteen-3', '轻食', '健康轻食沙拉', '轻食', 2, '二层F区', 18, 32, 'none', ARRAY['轻食','健康'], ARRAY['低卡','营养'], '10:30-20:30', '11:00-20:00', TRUE, FALSE, 35, 240, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.5, 41),
  ('stall-61', 'canteen-3', '煲老大', '特色煲仔饭', '粤菜', 2, '二层G区', 18, 30, 'none', ARRAY['煲仔饭','粤菜'], ARRAY['锅巴香','入味'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 40, 245, 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=600&q=80', 4.5, 43),
  ('stall-62', 'canteen-3', '小锅焖面', '特色小锅焖面', '面食', 2, '二层H区', 12, 22, 'mild', ARRAY['焖面','特色'], ARRAY['劲道','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 250, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.4, 39),
  ('stall-63', 'canteen-3', '小炒肉', '农家小炒肉', '小炒', 2, '二层I区', 15, 26, 'hot', ARRAY['小炒肉','农家'], ARRAY['香辣','下饭'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 255, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 47),
  ('stall-64', 'canteen-3', '炒米粉', '特色炒米粉', '米粉', 2, '二层J区', 12, 20, 'mild', ARRAY['炒米粉','特色'], ARRAY['爽滑','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 32, 260, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.3, 44),
  ('stall-65', 'canteen-3', '超级堡', '超级汉堡套餐', '汉堡', 3, '三层A区', 15, 28, 'none', ARRAY['汉堡','套餐'], ARRAY['份量足','实惠'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 38, 265, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.4, 36),
  ('stall-66', 'canteen-3', '轻甜茶季', '特色茶饮', '饮品', 3, '三层B区', 8, 18, 'none', ARRAY['茶饮','特色'], ARRAY['清新','口味多样'], '10:00-21:00', '10:00-21:00', TRUE, FALSE, 25, 270, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.5, 52),
  ('stall-67', 'canteen-3', '民族餐厅', '清真美食', '综合', 3, '三层C区', 12, 24, 'none', ARRAY['清真','民族'], ARRAY['正宗','干净'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 275, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.6, 33),
  ('stall-68', 'canteen-3', '麻辣拌', '东北麻辣拌', '小吃', 3, '三层D区', 10, 22, 'hot', ARRAY['麻辣拌','东北'], ARRAY['麻辣','酸甜'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 32, 280, 'https://images.unsplash.com/photo-1604908177066-ff0fcb0e2e2f?w=600&q=80', 4.5, 48),
  ('stall-69', 'canteen-3', '广西螺蛳粉', '正宗广西螺蛳粉', '米粉', 3, '三层E区', 12, 24, 'hot', ARRAY['螺蛳粉','广西','臭'], ARRAY['正宗','酸爽'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 285, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 56),
  ('stall-70', 'canteen-3', '大碗面', '超大碗面食', '面食', 3, '三层F区', 10, 20, 'mild', ARRAY['大碗面','实惠'], ARRAY['份量足','实惠'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 30, 290, 'https://images.unsplash.com/photo-1719785046018-8f599ef38984?w=600&q=80', 4.4, 41),
  ('stall-9', 'canteen-4', '小炒鸡铁锅炖', '铁锅炖煮，鸡肉入味', '小炒', 1, 'A区', 15, 28, 'medium', ARRAY['小炒','铁锅炖'], ARRAY['份量足','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 180, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80', 4.5, 48),
  ('stall-10', 'canteen-4', '咖喱蛋包饭', '日式咖喱配蛋包饭', '咖喱', 1, 'B区', 12, 22, 'mild', ARRAY['咖喱','蛋包饭'], ARRAY['香浓','口感丰富'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 185, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80', 4.3, 36),
  ('stall-16', 'canteen-4', '新疆炒米粉', '正宗新疆风味炒米粉', '米粉', 1, 'C区', 14, 26, 'hot', ARRAY['炒米粉','新疆风味','辣'], ARRAY['份量足','够味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 190, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 52),
  ('stall-23', 'canteen-4', '叉烧猪脚饭', '港式叉烧配猪脚', '快餐', 1, 'D区', 16, 28, 'none', ARRAY['叉烧','猪脚饭'], ARRAY['港式风味','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 40, 195, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 38),
  ('stall-24', 'canteen-4', '生烫米线', '新鲜食材现烫', '米线', 1, 'E区', 10, 18, 'mild', ARRAY['米线','生烫','新鲜'], ARRAY['新鲜','快捷'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 30, 200, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 42),
  ('stall-25', 'canteen-4', '觅食客', '自选快餐，多种选择', '快餐', 1, 'F区', 8, 18, 'none', ARRAY['自选','快餐'], ARRAY['选择多','快捷'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 50, 205, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.2, 65),
  ('stall-26', 'canteen-4', '蛋码饭', '蛋炒饭配各种码子', '炒饭', 1, 'G区', 10, 18, 'mild', ARRAY['蛋炒饭','码子'], ARRAY['实惠','快捷'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 35, 210, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.3, 45),
  ('stall-27', 'canteen-4', '酸辣粉肉夹馍', '酸辣粉配肉夹馍', '小吃', 1, 'H区', 10, 20, 'medium', ARRAY['酸辣粉','肉夹馍','套餐'], ARRAY['酸辣开胃','搭配实惠'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 30, 215, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.4, 51),
  ('stall-28', 'canteen-4', '炒饭', '各种口味炒饭', '炒饭', 1, 'I区', 8, 16, 'mild', ARRAY['炒饭','多种口味'], ARRAY['快捷','实惠'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 25, 220, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.1, 39),
  ('stall-29', 'canteen-4', '袁记云饺', '手工水饺，新鲜现包', '水饺', 1, 'J区', 12, 22, 'mild', ARRAY['水饺','手工'], ARRAY['新鲜','现包'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 30, 225, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.6, 58),
  ('stall-30', 'canteen-4', '快餐', '中式快餐，方便快捷', '快餐', 1, 'K区', 10, 18, 'none', ARRAY['快餐','便捷'], ARRAY['快捷','实惠'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 40, 230, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.0, 48),
  ('stall-31', 'canteen-4', '福鼎肉片', '福建特色小吃', '小吃', 1, 'L区', 8, 16, 'mild', ARRAY['福鼎肉片','特色'], ARRAY['Q弹','鲜美'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 25, 235, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 43),
  ('stall-32', 'canteen-4', '兰州牛肉面', '正宗兰州拉面', '面食', 1, 'M区', 10, 18, 'mild', ARRAY['拉面','正宗'], ARRAY['汤清','面劲道'], '08:00-13:30 / 16:30-19:30', '08:30-13:30', TRUE, FALSE, 35, 240, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.4, 62),
  ('stall-33', 'canteen-4', '茶百道', '网红茶饮', '饮品', 1, 'N区', 12, 28, 'none', ARRAY['奶茶','果茶','网红'], ARRAY['口感丰富','品种多'], '10:00-22:00', '10:00-22:00', TRUE, FALSE, 20, 245, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.5, 89),
  ('stall-34', 'canteen-4', '广式烧腊', '港式烧腊饭', '烧腊', 1, 'O区', 18, 32, 'none', ARRAY['烧腊','港式'], ARRAY['皮脆','肉嫩'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 35, 250, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.6, 54),
  ('stall-35', 'canteen-4', '麻辣烫', '自选麻辣烫', '麻辣烫', 1, 'P区', 12, 28, 'medium', ARRAY['麻辣烫','自选'], ARRAY['食材丰富','辣度可选'], '10:00-13:30 / 16:00-19:30', '10:30-14:00', TRUE, FALSE, 40, 255, 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=600&q=80', 4.3, 72),
  ('stall-36', 'canteen-4', '盖浇饭', '各种口味盖浇饭', '盖浇饭', 2, '二层A区', 12, 22, 'mild', ARRAY['盖浇饭','多种口味'], ARRAY['份量足','入味'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 45, 260, 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=600&q=80', 4.2, 41),
  ('stall-37', 'canteen-4', '淮扬小炒', '淮扬风味小炒', '小炒', 2, '二层B区', 15, 28, 'none', ARRAY['淮扬菜','小炒'], ARRAY['清淡','精致'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 50, 265, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.5, 33),
  ('stall-38', 'canteen-4', '健康餐', '低脂健康餐', '轻食', 2, '二层C区', 18, 32, 'none', ARRAY['健康','低脂'], ARRAY['低卡','营养'], '10:30-20:30', '11:00-20:00', TRUE, FALSE, 35, 270, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.6, 47),
  ('stall-39', 'canteen-4', '水果捞', '鲜果搭配清爽配方', '甜品', 3, '三层A区', 10, 22, 'none', ARRAY['水果捞','清爽'], ARRAY['现切','低负担'], '10:30-20:30', '11:00-20:00', TRUE, FALSE, 30, 275, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.7, 29),
  ('stall-21', 'canteen-4', '益和糖', '特色饮品店，健康低糖', '饮品', 2, 'B区', 8, 20, 'none', ARRAY['健康饮品','低糖'], ARRAY['健康低糖','口感清新'], '10:00-21:00', '10:00-21:00', TRUE, FALSE, 30, 180, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.6, 58)
ON CONFLICT DO NOTHING;

-- Seed Signature Dishes
INSERT INTO "SignatureDishes" ("stall_id", "name", "description", "image_url", "recommend_count", "keywords")
VALUES
  ('stall-1', '经典麻辣烫', '汤底鲜美、食材新鲜', 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=200&q=80', 94, ARRAY['汤底鲜美','食材新鲜','份量大']),
  ('stall-1', '招牌冒菜', '份量足、性价比高', 'https://images.unsplash.com/photo-1703945530505-2f06e3e1cf97?w=200&q=80', 61, ARRAY['份量足','性价比高']),
  ('stall-2', '番茄鸡蛋刀削面', '酸甜可口，营养丰富', 'https://images.unsplash.com/photo-1719785046018-8f599ef38984?w=200&q=80', 67, ARRAY['酸甜','营养','不辣']),
  ('stall-3', '黄焖鸡+香菇', '香浓入味，肉质鲜嫩', 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=200&q=80', 87, ARRAY['香浓','鲜嫩','下饭']),
  ('stall-4', '腊味煲仔饭', '腊肠香气浓郁，米饭软糯', 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=200&q=80', 52, ARRAY['香浓','软糯','经典']),
  ('stall-6', '牛肉拉面', '汤清肉嫩，面条劲道', 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=200&q=80', 78, ARRAY['汤清','肉嫩','劲道']),
  ('stall-7', '鲜肉汤包', '皮薄汁多', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=200&q=80', 55, ARRAY['现蒸','汁多']),
  ('stall-8', '鸡蛋肠粉', '滑嫩鲜香', 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=200&q=80', 48, ARRAY['石磨','鲜香']),
  ('stall-9', '鸡胸谷物碗', '高蛋白低脂', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&q=80', 66, ARRAY['高蛋白','低脂']),
  ('stall-10', '招牌烤翅', '外焦里嫩', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=200&q=80', 71, ARRAY['夜宵','香辣'])
ON CONFLICT DO NOTHING;

-- Seed StallPhotos
INSERT INTO "StallPhotos" ("stall_id", "uploaded_by", "url", "caption", "photo_type", "sort_order", "is_approved")
VALUES
  ('stall-1', 'system', 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=800&q=80', '档口门面', 'storefront', 0, TRUE),
  ('stall-1', 'system', 'https://images.unsplash.com/photo-1703945530505-2f06e3e1cf97?w=800&q=80', '就餐区', 'dining_area', 1, TRUE),
  ('stall-1', 'system', 'https://images.unsplash.com/photo-1611345157614-26d3bdd10c93?w=800&q=80', '招牌菜', 'signature_dish', 2, TRUE),
  ('stall-2', 'system', 'https://images.unsplash.com/photo-1719785046018-8f599ef38984?w=800&q=80', '刀削面', 'storefront', 0, TRUE),
  ('stall-3', 'system', 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=800&q=80', '黄焖鸡', 'storefront', 0, TRUE),
  ('stall-7', 'system', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=800&q=80', '汤包档口', 'storefront', 0, TRUE),
  ('stall-8', 'system', 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&q=80', '肠粉档口', 'storefront', 0, TRUE),
  ('stall-9', 'system', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80', '轻食档口', 'storefront', 0, TRUE),
  ('stall-10', 'system', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800&q=80', '烧烤露台', 'storefront', 0, TRUE)
ON CONFLICT DO NOTHING;
