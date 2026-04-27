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

-- Seed Canteens
INSERT INTO "Canteens" ("id", "name", "location", "floors", "total_seats", "description")
VALUES
  ('canteen-1', '沁园食堂', '校园中心区', 3, 500, '校园最大食堂，档口种类丰富'),
  ('canteen-2', '润园食堂', '教学楼东侧', 3, 450, '环境安静，教职工专区'),
  ('canteen-3', '泽园食堂', '宿舍区南门', 3, 200, '靠近宿舍，早餐丰富'),
  ('canteen-4', '澄园食堂', '体育馆北侧', 3, 280, '轻食与夜宵为主，靠近运动场')
ON CONFLICT ("id") DO NOTHING;

-- Seed Stalls
INSERT INTO "Stalls" ("id", "canteen_id", "name", "description", "cuisine", "floor", "zone", "price_min", "price_max", "spice_level", "tags", "features", "business_hours_weekday", "business_hours_weekend", "is_open", "is_staff_window", "seat_capacity", "distance_meters", "cover_image", "avg_rating", "review_count")
VALUES
  ('stall-1', 'canteen-1', '川湘麻辣烫', '正宗川湘风味，汤底鲜美，食材新鲜', '麻辣烫', 1, 'A区', 12, 28, 'medium', ARRAY['麻辣烫','辣度可选','支持打包'], ARRAY['份量大','上菜快','有座位'], '10:30-13:30 / 16:30-19:30', '11:00-14:00 / 17:00-19:00', TRUE, FALSE, 80, 45, 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=600&q=80', 4.3, 128),
  ('stall-2', 'canteen-1', '山西刀削面', '手工刀削面，劲道爽滑', '面食', 1, 'B区', 10, 18, 'none', ARRAY['面食','不辣'], ARRAY['手工制作','份量足'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 60, 62, 'https://images.unsplash.com/photo-1719785046018-8f599ef38984?w=600&q=80', 4.7, 89),
  ('stall-3', 'canteen-1', '黄焖鸡米饭', '正宗黄焖鸡，香浓入味', '盖浇饭', 1, 'C区', 15, 22, 'mild', ARRAY['盖浇饭','微辣'], ARRAY['份量足','性价比高'], '10:30-13:30 / 16:30-19:30', '11:00-14:00', TRUE, FALSE, 50, 78, 'https://images.unsplash.com/photo-1759418661781-2b37f26c4573?w=600&q=80', 4.1, 34),
  ('stall-4', 'canteen-1', '粤式煲仔饭', '传统粤式煲仔饭，香气四溢', '粤菜', 2, 'D区', 18, 35, 'none', ARRAY['粤菜','不辣','适合聚餐'], ARRAY['环境好','座位多'], '11:00-14:00 / 17:00-20:00', '11:00-14:00', TRUE, FALSE, 120, 95, 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?w=600&q=80', 4.5, 67),
  ('stall-11', 'canteen-1', '清真麻辣香锅', '香辣入味，菜品现炒，麻香浓郁', '香锅', 3, '三层F区', 16, 32, 'medium', ARRAY['麻香','香锅','可选辣度'], ARRAY['现炒','上菜快','适合下饭'], '10:30-13:30 / 16:30-19:30', '11:00-14:00 / 17:00-19:30', TRUE, FALSE, 90, 110, 'https://images.unsplash.com/photo-1604908176997-125f25cc500f?w=600&q=80', 4.4, 52),
  ('stall-5', 'canteen-2', '教工专属餐厅', '教职工专属，菜品精致', '综合', 3, '教工区', 20, 45, 'none', ARRAY['教职工窗口','安静环境'], ARRAY['独立通道','环境优雅'], '11:00-13:30 / 17:00-19:00', '11:00-13:00', TRUE, TRUE, 80, 200, 'https://images.unsplash.com/photo-1703945530505-2f06e3e1cf97?w=600&q=80', 4.6, 45),
  ('stall-12', 'canteen-2', '日式咖喱盖饭', '日式咖喱配秘制配料，浓香不腻', '咖喱', 1, '一层A区', 12, 26, 'mild', ARRAY['咖喱','盖饭','香浓'], ARRAY['口味稳定','份量足'], '11:00-13:30 / 17:00-19:30', '11:00-14:00', TRUE, FALSE, 70, 130, 'https://images.unsplash.com/photo-1604908177066-ff0fcb0e2e2f?w=600&q=80', 4.2, 39),
  ('stall-13', 'canteen-2', '凉皮', '酸辣爽口，冰镇更解暑', '小吃', 2, '二层B区', 8, 16, 'mild', ARRAY['凉皮','酸辣','清爽'], ARRAY['现拌','夏季热销'], '10:30-13:30 / 16:00-18:30', '11:00-14:00', TRUE, FALSE, 60, 160, 'https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=600&q=80', 4.5, 58),
  ('stall-6', 'canteen-1', '兰州拉面', '正宗兰州拉面，汤清味鲜', '面食', 1, 'E区', 8, 15, 'mild', ARRAY['面食','清淡'], ARRAY['上菜快','性价比高'], '07:00-13:30 / 16:30-19:30', '08:00-13:00', TRUE, FALSE, 40, 55, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.2, 56),
  ('stall-7', 'canteen-3', '金陵汤包', '现蒸汤包，早餐人气档口', '小吃', 1, '东档', 6, 14, 'none', ARRAY['早餐','汤包'], ARRAY['出餐快','性价比高'], '06:30-10:00 / 16:30-19:00', '07:00-10:30', TRUE, FALSE, 30, 120, 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&q=80', 4.4, 41),
  ('stall-8', 'canteen-3', '广式肠粉', '石磨肠粉，酱汁鲜香', '粤菜', 1, '西档', 10, 18, 'none', ARRAY['肠粉','清淡'], ARRAY['现做','适合夜宵前加餐'], '07:00-13:30 / 17:00-21:00', '08:00-14:00', TRUE, FALSE, 35, 125, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&q=80', 4.5, 28),
  ('stall-14', 'canteen-3', '烤冷面', '外酥内嫩，酱香浓郁，越吃越上头', '铁板烧', 2, '二层C区', 12, 24, 'mild', ARRAY['烤冷面','小吃','酱香'], ARRAY['现做','香辣可调'], '10:30-13:30 / 16:00-19:30', '11:00-14:00 / 17:00-20:00', TRUE, FALSE, 55, 150, 'https://images.unsplash.com/photo-1604909052743-6d5c2f07d6e0?w=600&q=80', 4.3, 33),
  ('stall-15', 'canteen-3', '酸辣粉', '酸香开胃，麻辣Q弹，浓郁汤底', '小吃', 3, '三层D区', 9, 18, 'medium', ARRAY['酸辣','粉类','开胃'], ARRAY['汤底浓','回购率高'], '10:00-13:30 / 16:00-20:00', '11:00-14:00 / 17:00-21:00', TRUE, FALSE, 50, 175, 'https://images.unsplash.com/photo-1604908177103-9aafc9d4c1b0?w=600&q=80', 4.6, 47),
  ('stall-9', 'canteen-4', '低脂轻食碗', '沙拉、谷物碗与低卡套餐', '轻食', 1, '一层A区', 18, 32, 'none', ARRAY['轻食','健康'], ARRAY['低卡','适合健身前后'], '10:30-20:30', '11:00-20:00', TRUE, FALSE, 45, 180, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.6, 52),
  ('stall-10', 'canteen-4', '运动场烧烤', '夜宵烤串与饮品', '烧烤', 2, '二层露台', 15, 40, 'medium', ARRAY['夜宵','烧烤'], ARRAY['露天座位','营业至深夜'], '17:00-23:30', '17:00-23:00', TRUE, FALSE, 70, 195, 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=600&q=80', 4.2, 63),
  ('stall-16', 'canteen-4', '水果捞', '鲜果搭配清爽配方，餐后甜品首选', '甜品', 3, '三层E区', 10, 22, 'none', ARRAY['水果捞','清爽','饭后甜品'], ARRAY['现切','低负担'], '10:30-20:30', '11:00-20:00', TRUE, FALSE, 60, 210, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80', 4.7, 21),
  ('stall-17', 'canteen-1', '蜜雪冰城', '全国连锁饮品店，性价比高', '饮品', 2, 'F区', 6, 15, 'none', ARRAY['奶茶','果茶','冰淇淋'], ARRAY['性价比高','品种丰富'], '10:00-22:00', '10:00-22:00', TRUE, FALSE, 40, 85, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.3, 156),
  ('stall-18', 'canteen-2', '瑞幸咖啡', '连锁咖啡品牌，品质保证', '饮品', 1, 'A区', 12, 25, 'none', ARRAY['咖啡','奶茶','轻食'], ARRAY['品质保证','环境舒适'], '08:00-21:00', '09:00-20:00', TRUE, FALSE, 50, 130, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80', 4.4, 98),
  ('stall-19', 'canteen-3', '库迪咖啡', '新兴咖啡品牌，创意饮品', '饮品', 1, 'C区', 10, 22, 'none', ARRAY['咖啡','创意饮品'], ARRAY['创意十足','价格亲民'], '08:30-20:30', '09:00-19:30', TRUE, FALSE, 35, 150, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80', 4.2, 76),
  ('stall-20', 'canteen-1', '茶百道', '网红茶饮品牌，口感丰富', '饮品', 3, 'G区', 12, 28, 'none', ARRAY['奶茶','果茶','小料丰富'], ARRAY['口感丰富','品种多样'], '10:30-22:30', '10:30-22:30', TRUE, FALSE, 45, 95, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.5, 124),
  ('stall-21', 'canteen-4', '益和糖', '特色饮品店，健康低糖', '饮品', 2, 'B区', 8, 20, 'none', ARRAY['健康饮品','低糖'], ARRAY['健康低糖','口感清新'], '10:00-21:00', '10:00-21:00', TRUE, FALSE, 30, 180, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.6, 58),
  ('stall-22', 'canteen-3', '一鸣真鲜奶吧', '新鲜奶制品，营养健康', '饮品', 1, 'D区', 6, 18, 'none', ARRAY['鲜奶','酸奶','面包'], ARRAY['新鲜健康','营养丰富'], '07:00-20:00', '08:00-19:00', TRUE, FALSE, 35, 125, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=600&q=80', 4.7, 89)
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
