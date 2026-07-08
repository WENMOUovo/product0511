import { drizzle } from 'drizzle-orm/postgres-js';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { drizzle as drizzleSqlite } from 'drizzle-orm/better-sqlite3';
import postgres from 'postgres';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import { PGlite } from '@electric-sql/pglite';
import Database from 'better-sqlite3';

config();

function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function stripPgcrypto(sql: string): string {
  return sql.replace(/CREATE EXTENSION IF NOT EXISTS "pgcrypto";\s*/gi, '');
}

async function runPgliteMigrations(pglite: PGlite): Promise<void> {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = ['0_init_add_user_model.sql', '1_add_canteen_stall_review_tables.sql'];
  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    const sql = stripPgcrypto(fs.readFileSync(fullPath, 'utf8'));
    await pglite.exec(sql);
  }
}

function runSqliteMigrations(db: Database): void {
  const migrationsDir = path.join(__dirname, 'migrations');
  const fullPath = path.join(migrationsDir, 'sqlite-init.sql');
  const sql = fs.readFileSync(fullPath, 'utf8');
  db.exec(sql);
  seedSqliteData(db);
}

function seedSqliteData(db: Database): void {
  const seedData = `
    INSERT OR IGNORE INTO "Canteens" ("id", "name", "location", "floors", "total_seats", "description")
    VALUES
      ('canteen-1', '沁园食堂', '校园中心区', 3, 500, '校园最大食堂，档口种类丰富，共三层'),
      ('canteen-2', '润园食堂', '教学楼东侧', 3, 450, '环境安静，教职工专区，共三层'),
      ('canteen-3', '泽园食堂', '宿舍区南门', 3, 200, '靠近宿舍，早餐丰富，共三层'),
      ('canteen-4', '澄园食堂', '体育馆北侧', 3, 280, '轻食与夜宵为主，靠近运动场，共三层');

    INSERT OR IGNORE INTO "Stalls" ("id", "canteen_id", "name", "description", "cuisine", "floor", "zone", "price_min", "price_max", "spice_level", "tags", "features", "business_hours_weekday", "business_hours_weekend", "is_open", "is_staff_window", "seat_capacity", "distance_meters", "cover_image", "avg_rating", "review_count")
    VALUES
      ('stall-105', 'canteen-1', '快餐', '中式快餐，方便快捷', '快餐', 1, 'A区', 10, 18, 'none', '["快餐","便捷"]', '["快捷","实惠"]', '10:00-13:30 / 16:00-19:30', '10:30-14:00', 1, 0, 50, 45, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.0, 65),
      ('stall-106', 'canteen-1', '麻辣烫', '自选麻辣烫，食材丰富', '麻辣烫', 1, 'B区', 12, 28, 'medium', '["麻辣烫","自选"]', '["食材丰富","辣度可选"]', '10:00-13:30 / 16:00-19:30', '10:30-14:00', 1, 0, 45, 50, 'https://images.unsplash.com/photo-1562403492-454d4b075cac?w=600&q=80', 4.3, 72),
      ('stall-107', 'canteen-1', '酷堡王', '特色汉堡套餐', '汉堡', 1, 'C区', 12, 22, 'none', '["汉堡","套餐"]', '["口味多样","快捷"]', '10:30-13:30 / 16:30-19:30', '11:00-14:00', 1, 0, 35, 55, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80', 4.3, 42),
      ('stall-108', 'canteen-1', '烤鸭', '北京烤鸭', '烤鸭', 1, 'D区', 18, 32, 'none', '["烤鸭","北京风味"]', '["皮脆","肉嫩"]', '10:30-13:30 / 16:30-19:30', '11:00-14:00', 1, 0, 40, 60, 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&q=80', 4.6, 46),
      ('stall-71', 'canteen-2', '辣椒炒肉', '农家辣椒炒肉，香辣下饭', '小炒', 1, 'A区', 14, 26, 'hot', '["辣椒炒肉","农家"]', '["香辣","下饭"]', '10:30-13:30 / 16:30-19:30', '11:00-14:00', 1, 0, 45, 130, 'https://images.unsplash.com/photo-1541450805745-48263d97000d?w=600&q=80', 4.5, 52),
      ('stall-7', 'canteen-3', '牛肉面', '正宗牛肉面，汤清味鲜', '面食', 1, 'A区', 10, 20, 'mild', '["牛肉面","面食"]', '["汤清","面劲道"]', '08:00-13:30 / 16:30-19:30', '08:30-13:30', 1, 0, 40, 120, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.4, 56),
      ('stall-9', 'canteen-4', '小炒鸡铁锅炖', '铁锅炖煮，鸡肉入味', '小炒', 1, 'A区', 15, 28, 'medium', '["小炒","铁锅炖"]', '["份量足","入味"]', '10:30-13:30 / 16:30-19:30', '11:00-14:00', 1, 0, 45, 180, 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&q=80', 4.5, 48),
      ('stall-32', 'canteen-4', '兰州牛肉面', '正宗兰州拉面', '面食', 1, 'M区', 10, 18, 'mild', '["拉面","正宗"]', '["汤清","面劲道"]', '08:00-13:30 / 16:30-19:30', '08:30-13:30', 1, 0, 35, 240, 'https://images.unsplash.com/photo-1685209743819-dab6a8a853e7?w=600&q=80', 4.4, 62),
      ('stall-33', 'canteen-4', '茶百道', '网红茶饮', '饮品', 1, 'N区', 12, 28, 'none', '["奶茶","果茶","网红"]', '["口感丰富","品种多"]', '10:00-22:00', '10:00-22:00', 1, 0, 20, 245, 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&q=80', 4.5, 89);
  `;
  db.exec(seedData);
}

export let db: ReturnType<typeof drizzle> | ReturnType<typeof drizzlePglite> | ReturnType<typeof drizzleSqlite>;
export let currentDbType: 'sqlite' | 'postgres' | 'pglite' = 'pglite';
export let sqliteDb: Database | null = null;

export async function connectDatabase(): Promise<void> {
  if (process.env.DATABASE_TYPE === 'sqlite') {
    const dbPath = process.env.DATABASE_PATH || './data/canteen.db';
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    sqliteDb = new Database(dbPath);
    sqliteDb.function('now', () => new Date().toISOString());
    runSqliteMigrations(sqliteDb);
    db = drizzleSqlite(sqliteDb);
    currentDbType = 'sqlite';
    console.log(`[db] Using SQLite database: ${dbPath}`);
    return;
  }

  if (process.env.DATABASE_URL) {
    const client = postgres(process.env.DATABASE_URL, {
      ssl: { rejectUnauthorized: false },
      max: 10,
      idle_timeout: 20,
      connect_timeout: 10,
    });
    db = drizzle(client);
    currentDbType = 'postgres';
    console.log('[db] Using PostgreSQL database');
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'DATABASE_URL is required in production. Set it to your PostgreSQL connection string.'
    );
  }

  console.warn(
    '[dev] No DATABASE_URL — using embedded PGlite (in-memory). Data is lost when the server stops.'
  );
  const pglite = new PGlite();
  await pglite.waitReady;
  await runPgliteMigrations(pglite);
  db = drizzlePglite(pglite);
  currentDbType = 'pglite';
}

export { generateUUID };
