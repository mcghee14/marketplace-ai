import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  decimal,
  json,
  index,
  unique,
} from "drizzle-orm/mysql-core";

/**
 * Marketplace AI - Complete Database Schema
 * 
 * This schema supports:
 * - User authentication and profiles
 * - Subscription management (Free/Pro/Premium)
 * - Product inventory and photos
 * - Marketplace listings
 * - Pricing history
 * - Analytics and activity tracking
 * - Exports and integrations
 */

// ============================================================================
// USERS & AUTHENTICATION
// ============================================================================

/**
 * Core user table for authentication
 * Integrates with Manus OAuth / Supabase Auth
 */
export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    /** Unique identifier from auth provider (Manus OAuth / Supabase) */
    openId: varchar("openId", { length: 255 }).notNull().unique(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    name: text("name"),
    /** Auth provider: 'manus', 'google', 'apple', 'email' */
    loginMethod: varchar("loginMethod", { length: 64 }).default("email").notNull(),
    /** User role for access control */
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  },
  (table) => ({
    emailIdx: index("email_idx").on(table.email),
    openIdIdx: index("openId_idx").on(table.openId),
  })
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Extended user profile information
 * Stores additional user details beyond auth
 */
export const userProfiles = mysqlTable(
  "user_profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull().unique(),
    /** User's display name (may differ from auth name) */
    displayName: varchar("displayName", { length: 255 }),
    /** User's bio/about section */
    bio: text("bio"),
    /** Avatar image URL (S3) */
    avatarUrl: varchar("avatarUrl", { length: 512 }),
    /** User preferences stored as JSON */
    preferences: json("preferences").default({}),
    /** Seller rating (0-5) */
    rating: decimal("rating", { precision: 3, scale: 2 }).default("0"),
    /** Number of sales completed */
    salesCount: int("salesCount").default(0).notNull(),
    /** Total revenue from sales */
    totalRevenue: decimal("totalRevenue", { precision: 12, scale: 2 }).default("0"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
  })
);

export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = typeof userProfiles.$inferInsert;

// ============================================================================
// SUBSCRIPTIONS
// ============================================================================

/**
 * Subscription tier definitions
 * Defines feature access levels
 */
export const subscriptionTiers = mysqlTable("subscription_tiers", {
  id: int("id").autoincrement().primaryKey(),
  /** Tier name: 'free', 'pro', 'premium' */
  name: varchar("name", { length: 64 }).notNull().unique(),
  /** Display name for UI */
  displayName: varchar("displayName", { length: 255 }).notNull(),
  /** Monthly price in USD */
  monthlyPrice: decimal("monthlyPrice", { precision: 8, scale: 2 }).notNull(),
  /** Annual price in USD */
  annualPrice: decimal("annualPrice", { precision: 8, scale: 2 }).notNull(),
  /** Features included in this tier (JSON) */
  features: json("features").notNull(),
  /** Max products allowed */
  maxProducts: int("maxProducts").notNull(),
  /** Max listings per month */
  maxListingsPerMonth: int("maxListingsPerMonth").notNull(),
  /** Whether AI features are enabled */
  aiEnabled: boolean("aiEnabled").default(false).notNull(),
  /** Whether background removal is enabled */
  backgroundRemovalEnabled: boolean("backgroundRemovalEnabled").default(false).notNull(),
  /** Whether bulk operations are enabled */
  bulkOperationsEnabled: boolean("bulkOperationsEnabled").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SubscriptionTier = typeof subscriptionTiers.$inferSelect;
export type InsertSubscriptionTier = typeof subscriptionTiers.$inferInsert;

/**
 * User subscription records
 * Tracks which tier each user is subscribed to
 */
export const subscriptions = mysqlTable(
  "subscriptions",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull().unique(),
    /** Reference to subscription_tiers */
    tierId: int("tierId").notNull(),
    /** Subscription status: 'active', 'paused', 'cancelled', 'expired' */
    status: mysqlEnum("status", ["active", "paused", "cancelled", "expired"])
      .default("active")
      .notNull(),
    /** Billing cycle: 'monthly' or 'annual' */
    billingCycle: mysqlEnum("billingCycle", ["monthly", "annual"])
      .default("monthly")
      .notNull(),
    /** Stripe subscription ID (for future payment integration) */
    stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
    /** When subscription renews */
    renewsAt: timestamp("renewsAt"),
    /** When subscription was cancelled */
    cancelledAt: timestamp("cancelledAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    tierIdIdx: index("tier_id_idx").on(table.tierId),
  })
);

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

// ============================================================================
// PRODUCTS & PHOTOS
// ============================================================================

/**
 * Product inventory
 * Stores information about items the user wants to sell
 */
export const products = mysqlTable(
  "products",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Product name/title */
    name: varchar("name", { length: 255 }).notNull(),
    /** Product description */
    description: text("description"),
    /** Product category (e.g., 'clothing', 'electronics', 'home') */
    category: varchar("category", { length: 128 }).notNull(),
    /** Product condition: 'new', 'like-new', 'good', 'fair', 'poor' */
    condition: mysqlEnum("condition", ["new", "like-new", "good", "fair", "poor"])
      .default("good")
      .notNull(),
    /** Brand name */
    brand: varchar("brand", { length: 255 }),
    /** Color of the product */
    color: varchar("color", { length: 128 }),
    /** Material (e.g., 'cotton', 'leather', 'plastic') */
    material: varchar("material", { length: 128 }),
    /** Size (e.g., 'M', 'Large', '10') */
    size: varchar("size", { length: 64 }),
    /** Quantity available */
    quantity: int("quantity").default(1).notNull(),
    /** Whether product is listed for sale */
    isListed: boolean("isListed").default(false).notNull(),
    /** Whether product is archived */
    isArchived: boolean("isArchived").default(false).notNull(),
    /** AI-detected details (JSON) */
    aiDetectedDetails: json("aiDetectedDetails"),
    /** Visible flaws or issues */
    flaws: text("flaws"),
    /** Accessories included */
    accessories: text("accessories"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    categoryIdx: index("category_idx").on(table.category),
    isListedIdx: index("is_listed_idx").on(table.isListed),
  })
);

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

/**
 * Product photos
 * Stores images for each product
 */
export const productPhotos = mysqlTable(
  "product_photos",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull(),
    /** S3 URL of the photo */
    url: varchar("url", { length: 512 }).notNull(),
    /** Thumbnail URL (S3) */
    thumbnailUrl: varchar("thumbnailUrl", { length: 512 }),
    /** Whether this is the primary/featured photo */
    isPrimary: boolean("isPrimary").default(false).notNull(),
    /** Display order */
    displayOrder: int("displayOrder").default(0).notNull(),
    /** Original file size in bytes */
    fileSize: int("fileSize"),
    /** Image width in pixels */
    width: int("width"),
    /** Image height in pixels */
    height: int("height"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    productIdIdx: index("product_id_idx").on(table.productId),
    isPrimaryIdx: index("is_primary_idx").on(table.isPrimary),
  })
);

export type ProductPhoto = typeof productPhotos.$inferSelect;
export type InsertProductPhoto = typeof productPhotos.$inferInsert;

// ============================================================================
// MARKETPLACES & LISTINGS
// ============================================================================

/**
 * Marketplace definitions
 * Stores information about supported marketplaces
 */
export const marketplaces = mysqlTable("marketplaces", {
  id: int("id").autoincrement().primaryKey(),
  /** Marketplace slug: 'vinted', 'ebay', 'etsy', etc. */
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  /** Display name */
  name: varchar("name", { length: 255 }).notNull(),
  /** Description */
  description: text("description"),
  /** Logo URL */
  logoUrl: varchar("logoUrl", { length: 512 }),
  /** Whether this marketplace is currently supported */
  isActive: boolean("isActive").default(true).notNull(),
  /** Marketplace-specific requirements (JSON) */
  requirements: json("requirements"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Marketplace = typeof marketplaces.$inferSelect;
export type InsertMarketplace = typeof marketplaces.$inferInsert;

/**
 * Product listings
 * Stores generated listings for each marketplace
 */
export const listings = mysqlTable(
  "listings",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull(),
    marketplaceId: int("marketplaceId").notNull(),
    /** Listing title (optimized for marketplace) */
    title: varchar("title", { length: 255 }).notNull(),
    /** Listing description */
    description: text("description"),
    /** Listing price in USD */
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    /** Listing status: 'draft', 'active', 'sold', 'archived' */
    status: mysqlEnum("status", ["draft", "active", "sold", "archived"])
      .default("draft")
      .notNull(),
    /** Marketplace-specific listing ID (if published) */
    externalListingId: varchar("externalListingId", { length: 255 }),
    /** Marketplace-specific URL */
    externalUrl: varchar("externalUrl", { length: 512 }),
    /** When listing was published */
    publishedAt: timestamp("publishedAt"),
    /** When listing was sold */
    soldAt: timestamp("soldAt"),
    /** SEO keywords */
    keywords: text("keywords"),
    /** Listing metadata (JSON) */
    metadata: json("metadata"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    productIdIdx: index("product_id_idx").on(table.productId),
    marketplaceIdIdx: index("marketplace_id_idx").on(table.marketplaceId),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type Listing = typeof listings.$inferSelect;
export type InsertListing = typeof listings.$inferInsert;

// ============================================================================
// PRICING & ANALYTICS
// ============================================================================

/**
 * Pricing history
 * Tracks price suggestions and changes
 */
export const pricingHistory = mysqlTable(
  "pricing_history",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull(),
    /** Quick sale price (lowest) */
    quickSalePrice: decimal("quickSalePrice", { precision: 10, scale: 2 }).notNull(),
    /** Recommended price (market average) */
    recommendedPrice: decimal("recommendedPrice", { precision: 10, scale: 2 }).notNull(),
    /** Premium price (highest) */
    premiumPrice: decimal("premiumPrice", { precision: 10, scale: 2 }).notNull(),
    /** Bundle price (if applicable) */
    bundlePrice: decimal("bundlePrice", { precision: 10, scale: 2 }),
    /** Reasoning for price suggestions */
    reasoning: text("reasoning"),
    /** Market data used for calculation */
    marketData: json("marketData"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    productIdIdx: index("product_id_idx").on(table.productId),
  })
);

export type PricingHistory = typeof pricingHistory.$inferSelect;
export type InsertPricingHistory = typeof pricingHistory.$inferInsert;

/**
 * Analytics events
 * Tracks user activity and engagement
 */
export const analyticsEvents = mysqlTable(
  "analytics_events",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Event type: 'product_created', 'listing_generated', 'export_created', etc. */
    eventType: varchar("eventType", { length: 128 }).notNull(),
    /** Event metadata */
    metadata: json("metadata"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    eventTypeIdx: index("event_type_idx").on(table.eventType),
  })
);

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type InsertAnalyticsEvent = typeof analyticsEvents.$inferInsert;

// ============================================================================
// EXPORTS & INTEGRATIONS
// ============================================================================

/**
 * Export records
 * Tracks when users export listings
 */
export const exports = mysqlTable(
  "exports",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Export format: 'pdf', 'csv', 'txt', 'json' */
    format: mysqlEnum("format", ["pdf", "csv", "txt", "json"]).notNull(),
    /** Marketplace(s) included in export */
    marketplaces: text("marketplaces"),
    /** Number of listings exported */
    listingCount: int("listingCount").notNull(),
    /** S3 URL of exported file */
    fileUrl: varchar("fileUrl", { length: 512 }),
    /** Export status: 'pending', 'completed', 'failed' */
    status: mysqlEnum("status", ["pending", "completed", "failed"])
      .default("pending")
      .notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    completedAt: timestamp("completedAt"),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type Export = typeof exports.$inferSelect;
export type InsertExport = typeof exports.$inferInsert;

/**
 * API keys / OAuth tokens
 * Stores marketplace API credentials for future integrations
 */
export const apiKeys = mysqlTable(
  "api_keys",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Provider: 'vinted', 'ebay', 'etsy', etc. */
    provider: varchar("provider", { length: 64 }).notNull(),
    /** Encrypted API key or token */
    token: text("token").notNull(),
    /** Refresh token (if applicable) */
    refreshToken: text("refreshToken"),
    /** When token expires */
    expiresAt: timestamp("expiresAt"),
    /** Whether this key is active */
    isActive: boolean("isActive").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    providerIdx: index("provider_idx").on(table.provider),
  })
);

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

// ============================================================================
// ACTIVITY LOG
// ============================================================================

/**
 * Activity log
 * Audit trail for important user actions
 */
export const activityLog = mysqlTable(
  "activity_log",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Action type: 'login', 'product_created', 'listing_published', etc. */
    action: varchar("action", { length: 128 }).notNull(),
    /** Description of the action */
    description: text("description"),
    /** IP address (for security) */
    ipAddress: varchar("ipAddress", { length: 45 }),
    /** User agent */
    userAgent: text("userAgent"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    actionIdx: index("action_idx").on(table.action),
  })
);

export type ActivityLog = typeof activityLog.$inferSelect;
export type InsertActivityLog = typeof activityLog.$inferInsert;

// ============================================================================
// TYPE EXPORTS
// ============================================================================

export type {
  User,
  InsertUser,
  UserProfile,
  InsertUserProfile,
  SubscriptionTier,
  InsertSubscriptionTier,
  Subscription,
  InsertSubscription,
  Product,
  InsertProduct,
  ProductPhoto,
  InsertProductPhoto,
  Marketplace,
  InsertMarketplace,
  Listing,
  InsertListing,
  PricingHistory,
  InsertPricingHistory,
  AnalyticsEvent,
  InsertAnalyticsEvent,
  Export,
  InsertExport,
  ApiKey,
  InsertApiKey,
  ActivityLog,
  InsertActivityLog,
};
