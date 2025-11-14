import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role", { length: 20 }).notNull().default('farmer'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Farm Records table
export const farmRecords = pgTable("farm_records", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  crop: varchar("crop", { length: 50 }).notNull(),
  county: varchar("county", { length: 50 }).notNull(),
  ward: varchar("ward", { length: 50 }).notNull(),
  gpsLat: decimal("gps_lat", { precision: 10, scale: 6 }),
  gpsLng: decimal("gps_lng", { precision: 10, scale: 6 }),
  plantingDate: timestamp("planting_date").notNull(),
  area: decimal("area", { precision: 12, scale: 2 }).notNull(),
  areaUnit: varchar("area_unit", { length: 10 }).notNull().default('m²'),
  status: varchar("status", { length: 20 }).notNull().default('planted'),
  harvestDate: timestamp("harvest_date"),
  harvestAmount: decimal("harvest_amount", { precision: 12, scale: 2 }),
  harvestUnit: varchar("harvest_unit", { length: 10 }).default('kg'),
  productivityPerSqM: decimal("productivity_per_sq_m", { precision: 10, scale: 4 }),
  performanceRating: varchar("performance_rating", { length: 20 }),
  soilData: jsonb("soil_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertFarmRecordSchema = createInsertSchema(farmRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  plantingDate: z.string().or(z.date()),
  harvestDate: z.string().or(z.date()).optional().nullable(),
  area: z.number().or(z.string()),
  harvestAmount: z.number().or(z.string()).optional().nullable(),
  gpsLat: z.number().or(z.string()).optional().nullable(),
  gpsLng: z.number().or(z.string()).optional().nullable(),
  productivityPerSqM: z.number().or(z.string()).optional().nullable(),
});

export type InsertFarmRecord = z.infer<typeof insertFarmRecordSchema>;
export type FarmRecord = typeof farmRecords.$inferSelect;

// Soil Analysis table
export const soilAnalyses = pgTable("soil_analyses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  farmRecordId: varchar("farm_record_id").references(() => farmRecords.id, { onDelete: 'set null' }),
  fileName: text("file_name"),
  pH: decimal("ph", { precision: 3, scale: 1 }),
  nitrogen: varchar("nitrogen", { length: 20 }),
  nitrogenPPM: integer("nitrogen_ppm"),
  phosphorus: varchar("phosphorus", { length: 20 }),
  phosphorusPPM: integer("phosphorus_ppm"),
  potassium: varchar("potassium", { length: 20 }),
  potassiumPPM: integer("potassium_ppm"),
  organicMatter: decimal("organic_matter", { precision: 4, scale: 2 }),
  zinc: decimal("zinc", { precision: 4, scale: 2 }),
  boron: decimal("boron", { precision: 4, scale: 2 }),
  sulfur: decimal("sulfur", { precision: 6, scale: 2 }),
  testDate: timestamp("test_date"),
  laboratory: text("laboratory"),
  recommendations: jsonb("recommendations"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertSoilAnalysisSchema = createInsertSchema(soilAnalyses).omit({
  id: true,
  createdAt: true,
}).extend({
  testDate: z.string().or(z.date()).optional().nullable(),
  pH: z.number().or(z.string()).optional().nullable(),
  organicMatter: z.number().or(z.string()).optional().nullable(),
  zinc: z.number().or(z.string()).optional().nullable(),
  boron: z.number().or(z.string()).optional().nullable(),
  sulfur: z.number().or(z.string()).optional().nullable(),
});

export type InsertSoilAnalysis = z.infer<typeof insertSoilAnalysisSchema>;
export type SoilAnalysis = typeof soilAnalyses.$inferSelect;

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: varchar("type", { length: 30 }).notNull(),
  message: text("message").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Market Listings table
export const marketListings = pgTable("market_listings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  product: varchar("product", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  price: decimal("price", { precision: 12, scale: 2 }).notNull(),
  unit: varchar("unit", { length: 20 }).notNull(),
  quantity: decimal("quantity", { precision: 12, scale: 2 }).notNull(),
  county: varchar("county", { length: 50 }).notNull(),
  ward: varchar("ward", { length: 50 }),
  description: text("description"),
  contactPhone: varchar("contact_phone", { length: 20 }),
  status: varchar("status", { length: 20 }).notNull().default('active'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertMarketListingSchema = createInsertSchema(marketListings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  price: z.number().or(z.string()),
  quantity: z.number().or(z.string()),
});

export type InsertMarketListing = z.infer<typeof insertMarketListingSchema>;
export type MarketListing = typeof marketListings.$inferSelect;
