import { z } from "zod";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import * as db from "./db";
import { invokeLLM } from "./_core/llm";

const COOKIE_NAME = "session";

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

const userProfileSchema = z.object({
  displayName: z.string().max(255).optional(),
  bio: z.string().max(1000).optional(),
  avatarUrl: z.string().url().optional(),
});

const updateUserPreferencesSchema = z.object({
  theme: z.enum(["light", "dark", "auto"]).optional(),
  language: z.string().optional(),
  notificationsEnabled: z.boolean().optional(),
});

const productSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(5000).optional(),
  category: z.string().min(1).max(128),
  condition: z.enum(["new", "like-new", "good", "fair", "poor"]),
  brand: z.string().max(255).optional(),
  color: z.string().max(128).optional(),
  material: z.string().max(128).optional(),
  size: z.string().max(64).optional(),
  quantity: z.number().int().min(1).default(1),
  flaws: z.string().optional(),
  accessories: z.string().optional(),
});

// ============================================================================
// ROOT ROUTER
// ============================================================================

export const appRouter = router({
  system: systemRouter,

  // ============================================================================
  // AUTH ROUTES
  // ============================================================================

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============================================================================
  // USER ROUTES
  // ============================================================================

  user: router({
    /**
     * Get current user's profile
     */
    profile: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getUserProfile(ctx.user.id);
      return profile || null;
    }),

    /**
     * Update user profile
     */
    updateProfile: protectedProcedure
      .input(userProfileSchema)
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),

    /**
     * Get user preferences
     */
    preferences: protectedProcedure.query(async ({ ctx }) => {
      const profile = await db.getUserProfile(ctx.user.id);
      return profile?.preferences || {};
    }),

    /**
     * Update user preferences
     */
    updatePreferences: protectedProcedure
      .input(updateUserPreferencesSchema)
      .mutation(async ({ ctx, input }) => {
        const profile = await db.getUserProfile(ctx.user.id);
        const currentPrefs = profile?.preferences || {};
        const updatedPrefs = { ...currentPrefs, ...input };
        await db.updateUserProfile(ctx.user.id, { preferences: updatedPrefs });
        return { success: true };
      }),
  }),

  // ============================================================================
  // SUBSCRIPTION ROUTES
  // ============================================================================

  subscription: router({
    /**
     * Get available subscription tiers
     */
    tiers: publicProcedure.query(async () => {
      return db.getSubscriptionTiers();
    }),

    /**
     * Get current user's subscription
     */
    current: protectedProcedure.query(async ({ ctx }) => {
      const subscription = await db.getUserSubscription(ctx.user.id);
      if (!subscription) {
        // Default to free tier
        const freeTier = await db.getSubscriptionTierByName("free");
        return {
          status: "active",
          tier: freeTier,
          billingCycle: "monthly",
          renewsAt: null,
        };
      }

      const tier = await db.getSubscriptionTierByName("free"); // TODO: fetch actual tier
      return {
        ...subscription,
        tier,
      };
    }),

    /**
     * Check if user has access to a feature
     */
    hasFeature: protectedProcedure
      .input(z.object({ feature: z.string() }))
      .query(async ({ ctx, input }) => {
        const subscription = await db.getUserSubscription(ctx.user.id);
        if (!subscription) {
          // Free tier users have limited features
          const freeFeatures = ["basic_listings", "single_photo"];
          return freeFeatures.includes(input.feature);
        }

        // TODO: Check tier features
        return true;
      }),
  }),

  // ============================================================================
  // PRODUCT ROUTES
  // ============================================================================

  products: router({
    /**
     * List user's products
     */
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().int().min(1).max(100).default(20),
          offset: z.number().int().min(0).default(0),
        })
      )
      .query(async ({ ctx, input }) => {
        return db.getUserProducts(ctx.user.id, input.limit, input.offset);
      }),

    /**
     * Get single product with photos
     */
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const product = await db.getProductById(input.id);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        const photos = await db.getProductPhotos(product.id);
        return { ...product, photos };
      }),

    /**
     * Create new product
     */
    create: protectedProcedure
      .input(productSchema)
      .mutation(async ({ ctx, input }) => {
        const productId = await db.createProduct({
          userId: ctx.user.id,
          ...input,
        });

        // Track analytics
        await db.trackAnalyticsEvent({
          userId: ctx.user.id,
          eventType: "product_created",
          metadata: { productId, category: input.category },
        });

        return { id: productId, ...input };
      }),

    /**
     * Update product
     */
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          ...productSchema.partial().shape,
        })
      )
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.id);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        const { id, ...updateData } = input;
        await db.updateProduct(id, updateData);
        return { success: true };
      }),

    /**
     * Delete product
     */
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.id);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        await db.deleteProduct(input.id);
        return { success: true };
      }),

    /**
     * Analyze product with AI (detect details from description)
     */
    analyzeWithAI: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        // Use LLM to extract product details
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are a product analysis expert. Extract detailed information about the product and return as JSON.",
            },
            {
              role: "user",
              content: `Analyze this product: ${product.name}. Description: ${product.description}. Return JSON with: brand, material, condition, color, size, accessories, flaws.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "product_analysis",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  brand: { type: "string" },
                  material: { type: "string" },
                  condition: { type: "string" },
                  color: { type: "string" },
                  size: { type: "string" },
                  accessories: { type: "string" },
                  flaws: { type: "string" },
                },
                required: ["brand", "condition"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        const analysis = typeof content === 'string' ? JSON.parse(content) : content;
        await db.updateProduct(input.productId, {
          aiDetectedDetails: analysis,
          brand: analysis.brand || product.brand,
          material: analysis.material || product.material,
          color: analysis.color || product.color,
          size: analysis.size || product.size,
        });

        return analysis;
      }),
  }),

  // ============================================================================
  // LISTING ROUTES
  // ============================================================================

  listings: router({
    /**
     * Get listings for a product
     */
    forProduct: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        return db.getProductListings(input.productId);
      }),

    /**
     * Generate listing for a marketplace
     */
    generate: protectedProcedure
      .input(
        z.object({
          productId: z.number(),
          marketplaceSlug: z.string(),
          price: z.number().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        const marketplace = await db.getMarketplaceBySlug(input.marketplaceSlug);
        if (!marketplace) {
          throw new Error("Marketplace not found");
        }

        // Use LLM to generate optimized listing
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are an expert marketplace listing writer. Create optimized listings for ${marketplace.name}.`,
            },
            {
              role: "user",
              content: `Create a listing for: ${product.name}. Category: ${product.category}. Condition: ${product.condition}. Description: ${product.description}. Price: $${input.price}. Return JSON with: title, description, keywords.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "listing_content",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  description: { type: "string" },
                  keywords: { type: "string" },
                },
                required: ["title", "description"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        const listing = typeof content === 'string' ? JSON.parse(content) : content;
        const listingId = await db.createListing({
          productId: input.productId,
          marketplaceId: marketplace.id as any,
          title: listing.title,
          description: listing.description,
          price: input.price.toString(),
          keywords: listing.keywords,
          status: "draft",
        });

        // Track analytics
        await db.trackAnalyticsEvent({
          userId: ctx.user.id,
          eventType: "listing_generated",
          metadata: { listingId, marketplace: input.marketplaceSlug },
        });

        return { id: listingId, ...listing, price: input.price };
      }),

    /**
     * Update listing
     */
    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          title: z.string().optional(),
          description: z.string().optional(),
          price: z.number().positive().optional(),
          status: z.enum(["draft", "active", "sold", "archived"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const listing = await db.getListing(input.id);
        if (!listing) {
          throw new Error("Listing not found");
        }

        const product = await db.getProductById(listing.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Unauthorized");
        }

        const { id, price, ...updateData } = input;
        const updatePayload: any = updateData;
        if (price !== undefined) {
          updatePayload.price = price.toString();
        }
        await db.updateListing(id, updatePayload);
        return { success: true };
      }),
  }),

  // ============================================================================
  // PRICING ROUTES
  // ============================================================================

  pricing: router({
    /**
     * Get price suggestions for a product
     */
    suggest: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        // Use LLM to suggest prices
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content:
                "You are a pricing expert. Suggest prices for used items based on condition and market data.",
            },
            {
              role: "user",
              content: `Suggest prices for: ${product.name}. Condition: ${product.condition}. Category: ${product.category}. Return JSON with: quickSalePrice, recommendedPrice, premiumPrice, reasoning.`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "pricing_suggestion",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  quickSalePrice: { type: "number" },
                  recommendedPrice: { type: "number" },
                  premiumPrice: { type: "number" },
                  reasoning: { type: "string" },
                },
                required: ["quickSalePrice", "recommendedPrice", "premiumPrice"],
                additionalProperties: false,
              },
            },
          },
        });

        const content = response.choices[0].message.content;
        const pricing = typeof content === 'string' ? JSON.parse(content) : content;
        await db.createPricingHistory({
          productId: input.productId,
          ...pricing,
        });

        return pricing;
      }),

    /**
     * Get latest pricing for a product
     */
    latest: protectedProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found");
        }

        return db.getLatestProductPricing(input.productId);
      }),
  }),

  // ============================================================================
  // ANALYTICS ROUTES
  // ============================================================================

  analytics: router({
    /**
     * Get user's recent activity
     */
    recentActivity: protectedProcedure
      .input(z.object({ limit: z.number().int().min(1).max(100).default(20) }))
      .query(async ({ ctx, input }) => {
        return db.getUserAnalyticsEvents(ctx.user.id, input.limit);
      }),

    /**
     * Get user's activity log
     */
    activityLog: protectedProcedure
      .input(z.object({ limit: z.number().int().min(1).max(100).default(50) }))
      .query(async ({ ctx, input }) => {
        return db.getUserActivityLog(ctx.user.id, input.limit);
      }),

    /**
     * Get user statistics
     */
    stats: protectedProcedure.query(async ({ ctx }) => {
      const products = await db.getUserProducts(ctx.user.id, 1000);
      const profile = await db.getUserProfile(ctx.user.id);

      const productCount = products.length;
      const listedCount = products.filter((p) => p.isListed).length;

      return {
        productCount,
        listedCount,
        salesCount: profile?.salesCount || 0,
        totalRevenue: profile?.totalRevenue || "0",
        rating: profile?.rating || "0",
      };
    }),
  }),

  // ============================================================================
  // EXPORT ROUTES
  // ============================================================================

  exports: router({
    /**
     * Create export of listings
     */
    create: protectedProcedure
      .input(
        z.object({
          format: z.enum(["pdf", "csv", "txt", "json"]),
          marketplaces: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const exportId = await db.createExport({
          userId: ctx.user.id,
          format: input.format,
          marketplaces: input.marketplaces?.join(","),
          listingCount: 0,
          status: "pending",
        });

        // Track analytics
        await db.trackAnalyticsEvent({
          userId: ctx.user.id,
          eventType: "export_created",
          metadata: { exportId, format: input.format },
        });

        return { id: exportId, status: "pending" };
      }),

    /**
     * Get user's exports
     */
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserExports(ctx.user.id);
    }),
  }),

  // ============================================================================
  // MARKETPLACE ROUTES
  // ============================================================================

  marketplaces: router({
    /**
     * Get all supported marketplaces
     */
    list: publicProcedure.query(async () => {
      return db.getMarketplaces();
    }),
  }),
});

export type AppRouter = typeof appRouter;
