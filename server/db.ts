import { eq, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  userProfiles,
  InsertUserProfile,
  subscriptions,
  InsertSubscription,
  subscriptionTiers,
  products,
  InsertProduct,
  productPhotos,
  InsertProductPhoto,
  listings,
  InsertListing,
  pricingHistory,
  InsertPricingHistory,
  analyticsEvents,
  InsertAnalyticsEvent,
  exports,
  InsertExport,
  activityLog,
  InsertActivityLog,
  marketplaces,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

/**
 * Lazily create the drizzle instance so local tooling can run without a DB.
 */
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// USER MANAGEMENT
// ============================================================================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId || !user.email) {
    throw new Error("User openId and email are required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
      email: user.email,
      loginMethod: user.loginMethod || "email",
    };

    const updateSet: Record<string, unknown> = {
      email: user.email,
      loginMethod: user.loginMethod || "email",
    };

    if (user.name !== undefined) {
      values.name = user.name;
      updateSet.name = user.name;
    }

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }

    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// USER PROFILES
// ============================================================================

export async function createUserProfile(profile: InsertUserProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(userProfiles).values(profile);
}

export async function getUserProfile(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(userProfiles)
    .where(eq(userProfiles.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfile(userId: number, data: Partial<InsertUserProfile>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(userProfiles).set(data).where(eq(userProfiles.userId, userId));
}

// ============================================================================
// SUBSCRIPTIONS
// ============================================================================

export async function getSubscriptionTiers() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(subscriptionTiers);
}

export async function getSubscriptionTierByName(name: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(subscriptionTiers)
    .where(eq(subscriptionTiers.name, name))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserSubscription(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createSubscription(subscription: InsertSubscription) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(subscriptions).values(subscription);
  const inserted = await db.select().from(subscriptions).where(eq(subscriptions.userId, subscription.userId)).limit(1);
  return inserted[0]?.id || 0;
}

export async function updateSubscription(userId: number, data: Partial<InsertSubscription>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(subscriptions).set(data).where(eq(subscriptions.userId, userId));
}

// ============================================================================
// PRODUCTS
// ============================================================================

export async function createProduct(product: InsertProduct) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(products).values(product);
  // Return the product after insert to get the ID
  const inserted = await db.select().from(products).where(eq(products.userId, product.userId)).orderBy(products.createdAt).limit(1);
  return inserted[0]?.id || 0;
}

export async function getUserProducts(userId: number, limit = 100, offset = 0) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(products)
    .where(eq(products.userId, userId))
    .limit(limit)
    .offset(offset);
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateProduct(id: number, data: Partial<InsertProduct>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(products).where(eq(products.id, id));
}

// ============================================================================
// PRODUCT PHOTOS
// ============================================================================

export async function createProductPhoto(photo: InsertProductPhoto) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(productPhotos).values(photo);
  const inserted = await db.select().from(productPhotos).where(eq(productPhotos.productId, photo.productId)).orderBy(productPhotos.createdAt).limit(1);
  return inserted[0]?.id || 0;
}

export async function getProductPhotos(productId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(productPhotos)
    .where(eq(productPhotos.productId, productId))
    .orderBy(productPhotos.displayOrder);
}

export async function deleteProductPhoto(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(productPhotos).where(eq(productPhotos.id, id));
}

// ============================================================================
// LISTINGS
// ============================================================================

export async function createListing(listing: InsertListing) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(listings).values(listing);
  const inserted = await db.select().from(listings).where(eq(listings.productId, listing.productId)).orderBy(listings.createdAt).limit(1);
  return inserted[0]?.id || 0;
}

export async function getProductListings(productId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(listings).where(eq(listings.productId, productId));
}

export async function getListing(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(listings).where(eq(listings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateListing(id: number, data: Partial<InsertListing>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(listings).set(data).where(eq(listings.id, id));
}

// ============================================================================
// PRICING
// ============================================================================

export async function createPricingHistory(pricing: InsertPricingHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(pricingHistory).values(pricing);
  const inserted = await db.select().from(pricingHistory).where(eq(pricingHistory.productId, pricing.productId)).orderBy(pricingHistory.createdAt).limit(1);
  return inserted[0]?.id || 0;
}

export async function getLatestProductPricing(productId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(pricingHistory)
    .where(eq(pricingHistory.productId, productId))
    .orderBy(pricingHistory.createdAt)
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// ANALYTICS
// ============================================================================

export async function trackAnalyticsEvent(event: InsertAnalyticsEvent) {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(analyticsEvents).values(event);
  } catch (error) {
    console.error("[Database] Failed to track analytics event:", error);
  }
}

export async function getUserAnalyticsEvents(userId: number, limit = 100) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(analyticsEvents)
    .where(eq(analyticsEvents.userId, userId))
    .orderBy(analyticsEvents.createdAt)
    .limit(limit);
}

// ============================================================================
// EXPORTS
// ============================================================================

export async function createExport(exportRecord: InsertExport) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(exports).values(exportRecord);
  const inserted = await db.select().from(exports).where(eq(exports.userId, exportRecord.userId)).orderBy(exports.createdAt).limit(1);
  return inserted[0]?.id || 0;
}

export async function getUserExports(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(exports)
    .where(eq(exports.userId, userId))
    .orderBy(exports.createdAt)
    .limit(limit);
}

export async function updateExport(id: number, data: Partial<InsertExport>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(exports).set(data).where(eq(exports.id, id));
}

// ============================================================================
// ACTIVITY LOG
// ============================================================================

export async function logActivity(log: InsertActivityLog) {
  const db = await getDb();
  if (!db) return;

  try {
    await db.insert(activityLog).values(log);
  } catch (error) {
    console.error("[Database] Failed to log activity:", error);
  }
}

export async function getUserActivityLog(userId: number, limit = 100) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(activityLog)
    .where(eq(activityLog.userId, userId))
    .orderBy(activityLog.createdAt)
    .limit(limit);
}

// ============================================================================
// MARKETPLACES
// ============================================================================

export async function getMarketplaces() {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(marketplaces).where(eq(marketplaces.isActive, true));
}

export async function getMarketplaceBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(marketplaces)
    .where(eq(marketplaces.slug, slug))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}
