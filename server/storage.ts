import {
  users,
  farmRecords,
  soilAnalyses,
  notifications,
  marketListings,
  type User,
  type UpsertUser,
  type FarmRecord,
  type InsertFarmRecord,
  type SoilAnalysis,
  type InsertSoilAnalysis,
  type Notification,
  type InsertNotification,
  type MarketListing,
  type InsertMarketListing,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Farm Records
  getFarmRecordsByUserId(userId: string): Promise<FarmRecord[]>;
  createFarmRecord(record: InsertFarmRecord): Promise<FarmRecord>;
  updateFarmRecord(id: string, record: Partial<InsertFarmRecord>): Promise<FarmRecord | undefined>;
  deleteFarmRecord(id: string): Promise<void>;

  // Soil Analyses
  getSoilAnalysesByUserId(userId: string): Promise<SoilAnalysis[]>;
  createSoilAnalysis(analysis: InsertSoilAnalysis): Promise<SoilAnalysis>;

  // Notifications
  getNotificationsByUserId(userId: string): Promise<Notification[]>;
  createNotification(notification: InsertNotification): Promise<Notification>;
  markNotificationAsRead(id: string): Promise<void>;

  // Market Listings
  getMarketListings(): Promise<MarketListing[]>;
  createMarketListing(listing: InsertMarketListing): Promise<MarketListing>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Farm Records
  async getFarmRecordsByUserId(userId: string): Promise<FarmRecord[]> {
    return await db
      .select()
      .from(farmRecords)
      .where(eq(farmRecords.userId, userId))
      .orderBy(desc(farmRecords.createdAt));
  }

  async createFarmRecord(record: InsertFarmRecord): Promise<FarmRecord> {
    const [created] = await db
      .insert(farmRecords)
      .values(record)
      .returning();
    return created;
  }

  async updateFarmRecord(id: string, record: Partial<InsertFarmRecord>): Promise<FarmRecord | undefined> {
    const [updated] = await db
      .update(farmRecords)
      .set({ ...record, updatedAt: new Date() })
      .where(eq(farmRecords.id, id))
      .returning();
    return updated;
  }

  async deleteFarmRecord(id: string): Promise<void> {
    await db.delete(farmRecords).where(eq(farmRecords.id, id));
  }

  // Soil Analyses
  async getSoilAnalysesByUserId(userId: string): Promise<SoilAnalysis[]> {
    return await db
      .select()
      .from(soilAnalyses)
      .where(eq(soilAnalyses.userId, userId))
      .orderBy(desc(soilAnalyses.createdAt));
  }

  async createSoilAnalysis(analysis: InsertSoilAnalysis): Promise<SoilAnalysis> {
    const [created] = await db
      .insert(soilAnalyses)
      .values(analysis)
      .returning();
    return created;
  }

  // Notifications
  async getNotificationsByUserId(userId: string): Promise<Notification[]> {
    return await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [created] = await db
      .insert(notifications)
      .values(notification)
      .returning();
    return created;
  }

  async markNotificationAsRead(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id));
  }

  // Market Listings
  async getMarketListings(): Promise<MarketListing[]> {
    return await db
      .select()
      .from(marketListings)
      .where(eq(marketListings.status, 'active'))
      .orderBy(desc(marketListings.createdAt));
  }

  async createMarketListing(listing: InsertMarketListing): Promise<MarketListing> {
    const [created] = await db
      .insert(marketListings)
      .values(listing)
      .returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
