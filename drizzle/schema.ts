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
// MULTI-CHANNEL CROSS-LISTING
// ============================================================================

/**
 * Platform connections
 * Stores OAuth credentials and connection status for each marketplace
 */
export const platformConnections = mysqlTable(
  "platform_connections",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    /** Platform slug: 'ebay', 'etsy', 'mercari', 'poshmark', 'vinted' */
    platform: varchar("platform", { length: 64 }).notNull(),
    /** Account name/username on the platform */
    accountName: varchar("accountName", { length: 255 }),
    /** Account ID from platform (e.g., eBay seller ID) */
    accountId: varchar("accountId", { length: 255 }),
    /** Encrypted OAuth access token */
    accessToken: text("accessToken").notNull(),
    /** Encrypted OAuth refresh token */
    refreshToken: text("refreshToken"),
    /** Token expiration timestamp */
    tokenExpiresAt: timestamp("tokenExpiresAt"),
    /** OAuth scope granted */
    scope: text("scope"),
    /** Connection status: 'active', 'inactive', 'error', 'expired' */
    status: mysqlEnum("status", ["active", "inactive", "error", "expired"])
      .default("active")
      .notNull(),
    /** Last successful sync timestamp */
    lastSyncedAt: timestamp("lastSyncedAt"),
    /** Last sync error message */
    lastSyncError: text("lastSyncError"),
    /** Sync status: 'idle', 'syncing', 'error' */
    syncStatus: mysqlEnum("syncStatus", ["idle", "syncing", "error"])
      .default("idle")
      .notNull(),
    /** Platform-specific metadata (JSON) */
    metadata: json("metadata"),
    /** Whether this connection is active */
    isActive: boolean("isActive").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    platformIdx: index("platform_idx").on(table.platform),
    userPlatformIdx: index("user_platform_idx").on(table.userId, table.platform),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type PlatformConnection = typeof platformConnections.$inferSelect;
export type InsertPlatformConnection = typeof platformConnections.$inferInsert;

/**
 * Platform listings
 * Tracks listings across different platforms for each product
 */
export const platformListings = mysqlTable(
  "platform_listings",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull(),
    connectionId: int("connectionId").notNull(),
    /** Platform slug */
    platform: varchar("platform", { length: 64 }).notNull(),
    /** Platform-specific listing ID */
    platformListingId: varchar("platformListingId", { length: 255 }).notNull(),
    /** Direct URL to listing on platform */
    platformUrl: varchar("platformUrl", { length: 512 }),
    /** Listing title (platform-specific) */
    title: varchar("title", { length: 500 }).notNull(),
    /** Listing description (platform-specific) */
    description: text("description"),
    /** Price on this platform */
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    /** Quantity available on this platform */
    quantity: int("quantity").default(1).notNull(),
    /** Listing status: 'active', 'sold', 'delisted', 'error', 'pending' */
    status: mysqlEnum("status", ["active", "sold", "delisted", "error", "pending"])
      .default("pending")
      .notNull(),
    /** Platform-specific category/condition */
    platformCategory: varchar("platformCategory", { length: 255 }),
    /** When listing was published on platform */
    publishedAt: timestamp("publishedAt"),
    /** When listing was sold */
    soldAt: timestamp("soldAt"),
    /** Last time this listing was synced */
    lastSyncedAt: timestamp("lastSyncedAt"),
    /** Error message if sync failed */
    syncError: text("syncError"),
    /** Platform-specific metadata (JSON) */
    metadata: json("metadata"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    productIdIdx: index("product_id_idx").on(table.productId),
    connectionIdIdx: index("connection_id_idx").on(table.connectionId),
    platformIdx: index("platform_idx").on(table.platform),
    statusIdx: index("status_idx").on(table.status),
    platformListingIdIdx: index("platform_listing_id_idx").on(table.platformListingId),
  })
);

export type PlatformListing = typeof platformListings.$inferSelect;
export type InsertPlatformListing = typeof platformListings.$inferInsert;

/**
 * Cross-listing configurations
 * Stores which platforms a product should be listed on
 */
export const crossListingConfigs = mysqlTable(
  "cross_listing_configs",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull().unique(),
    userId: int("userId").notNull(),
    /** Platforms to list on (JSON array) */
    platforms: json("platforms").notNull(), // ['ebay', 'etsy', 'mercari']
    /** Whether to sync inventory across platforms */
    syncInventory: boolean("syncInventory").default(true).notNull(),
    /** Whether to auto-delist when sold out */
    autoDelistWhenSoldOut: boolean("autoDelistWhenSoldOut").default(true).notNull(),
    /** Price adjustment per platform (JSON) */
    priceAdjustments: json("priceAdjustments"), // { 'ebay': 1.1, 'etsy': 0.95 }
    /** Description template per platform (JSON) */
    descriptionTemplates: json("descriptionTemplates"),
    /** Whether cross-listing is enabled */
    isEnabled: boolean("isEnabled").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    productIdIdx: index("product_id_idx").on(table.productId),
    userIdIdx: index("user_id_idx").on(table.userId),
  })
);

export type CrossListingConfig = typeof crossListingConfigs.$inferSelect;
export type InsertCrossListingConfig = typeof crossListingConfigs.$inferInsert;

/**
 * Platform sync logs
 * Audit trail for all sync operations
 */
export const platformSyncLogs = mysqlTable(
  "platform_sync_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    productId: int("productId"),
    connectionId: int("connectionId"),
    /** Platform involved */
    platform: varchar("platform", { length: 64 }).notNull(),
    /** Action performed: 'create', 'update', 'delete', 'sync_inventory', 'sync_all' */
    action: varchar("action", { length: 64 }).notNull(),
    /** Status: 'success', 'failed', 'pending', 'retry' */
    status: mysqlEnum("status", ["success", "failed", "pending", "retry"])
      .default("pending")
      .notNull(),
    /** Error message if failed */
    errorMessage: text("errorMessage"),
    /** Number of items affected */
    itemsAffected: int("itemsAffected").default(0),
    /** Duration in milliseconds */
    duration: int("duration"),
    /** Sync details (JSON) */
    details: json("details"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    productIdIdx: index("product_id_idx").on(table.productId),
    platformIdx: index("platform_idx").on(table.platform),
    actionIdx: index("action_idx").on(table.action),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type PlatformSyncLog = typeof platformSyncLogs.$inferSelect;
export type InsertPlatformSyncLog = typeof platformSyncLogs.$inferInsert;

/**
 * Platform orders
 * Aggregated orders from all platforms
 */
export const platformOrders = mysqlTable(
  "platform_orders",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    productId: int("productId"),
    platformListingId: int("platformListingId"),
    /** Platform slug */
    platform: varchar("platform", { length: 64 }).notNull(),
    /** Platform order ID */
    platformOrderId: varchar("platformOrderId", { length: 255 }).notNull(),
    /** Buyer username/ID on platform */
    buyerName: varchar("buyerName", { length: 255 }),
    /** Order status: 'pending', 'paid', 'shipped', 'delivered', 'cancelled' */
    status: mysqlEnum("status", ["pending", "paid", "shipped", "delivered", "cancelled"])
      .default("pending")
      .notNull(),
    /** Sale price */
    price: decimal("price", { precision: 10, scale: 2 }).notNull(),
    /** Quantity sold */
    quantity: int("quantity").default(1).notNull(),
    /** Shipping address (JSON) */
    shippingAddress: json("shippingAddress"),
    /** Tracking number */
    trackingNumber: varchar("trackingNumber", { length: 255 }),
    /** When order was placed */
    orderDate: timestamp("orderDate"),
    /** When order was shipped */
    shippedDate: timestamp("shippedDate"),
    /** When order was delivered */
    deliveredDate: timestamp("deliveredDate"),
    /** Platform-specific metadata (JSON) */
    metadata: json("metadata"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    productIdIdx: index("product_id_idx").on(table.productId),
    platformIdx: index("platform_idx").on(table.platform),
    statusIdx: index("status_idx").on(table.status),
    platformOrderIdIdx: index("platform_order_id_idx").on(table.platformOrderId),
  })
);

export type PlatformOrder = typeof platformOrders.$inferSelect;
export type InsertPlatformOrder = typeof platformOrders.$inferInsert;

/**
 * Inventory sync queue
 * Queue for pending inventory sync operations
 */
export const inventorySyncQueue = mysqlTable(
  "inventory_sync_queue",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    productId: int("productId").notNull(),
    /** Platforms to sync to */
    platforms: text("platforms").notNull(), // JSON array
    /** Queue status: 'pending', 'processing', 'completed', 'failed' */
    status: mysqlEnum("status", ["pending", "processing", "completed", "failed"])
      .default("pending")
      .notNull(),
    /** Number of retry attempts */
    retryCount: int("retryCount").default(0),
    /** Error message if failed */
    errorMessage: text("errorMessage"),
    /** When this should be processed */
    processAt: timestamp("processAt").defaultNow(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    statusIdx: index("status_idx").on(table.status),
    processAtIdx: index("process_at_idx").on(table.processAt),
  })
);

export type InventorySyncQueue = typeof inventorySyncQueue.$inferSelect;
export type InsertInventorySyncQueue = typeof inventorySyncQueue.$inferInsert;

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
