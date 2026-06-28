# Marketplace AI - Architecture & Technology Stack

## Project Overview

**Marketplace AI** is a production-ready mobile SaaS application that enables sellers to photograph items once and instantly generate optimized listings for multiple online marketplaces using AI.

**Target:** 100,000+ users | **Platforms:** iOS, Android, Web | **Scalability:** Enterprise-grade

---

## Technology Stack

### Frontend (Mobile)

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | React Native | 0.81.5 | Cross-platform mobile development |
| **Runtime** | Expo | 54.0 | Managed React Native with OTA updates |
| **Router** | Expo Router | 6.0 | File-based routing (iOS/Android/Web) |
| **Language** | TypeScript | 5.9 | Type safety and developer experience |
| **Styling** | NativeWind v4 | 4.2.1 | Tailwind CSS for React Native |
| **State Management** | Zustand | (to be added) | Lightweight, scalable state |
| **Data Fetching** | TanStack Query | 5.90.12 | Server state management, caching |
| **API Client** | tRPC | 11.7.2 | End-to-end type safety |
| **UI Components** | React Native Built-ins | - | Platform-native components |
| **Animations** | Reanimated | 4.1.6 | High-performance animations |
| **Gestures** | Gesture Handler | 2.28.0 | Native gesture recognition |
| **Icons** | Expo Symbols / Material Icons | - | Cross-platform icon system |
| **Storage** | AsyncStorage / SecureStore | - | Local & encrypted storage |

### Backend (Server)

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Runtime** | Node.js | 22.13.0 | Server-side JavaScript |
| **Framework** | Express | 4.22.1 | HTTP server & routing |
| **API** | tRPC | 11.7.2 | Type-safe RPC framework |
| **Database** | PostgreSQL | (Supabase) | Relational data store |
| **ORM** | Drizzle | 0.44.7 | Type-safe database queries |
| **Auth** | Supabase Auth | - | OAuth, email, MFA support |
| **File Storage** | S3-compatible | (Manus) | Product photos, exports |
| **AI/Vision** | Manus LLM API | - | Product recognition, listing generation |
| **Validation** | Zod | 4.2.1 | Runtime schema validation |

### Development & DevOps

| Tool | Version | Purpose |
|------|---------|---------|
| **Package Manager** | pnpm | 9.12.0 | Fast, efficient dependency management |
| **Build Tool** | Metro | (Expo) | React Native bundler |
| **Testing** | Vitest | 2.1.9 | Fast unit testing framework |
| **Linting** | ESLint | 9.39.2 | Code quality & consistency |
| **Formatting** | Prettier | 3.7.4 | Automatic code formatting |
| **Git** | Git | - | Version control |
| **CI/CD** | (to be configured) | - | Automated testing & deployment |

---

## Folder Structure

```
marketplace-ai/
├── app/                                 # Expo Router app directory
│   ├── _layout.tsx                     # Root layout with providers
│   ├── (auth)/                         # Auth screens (not yet implemented)
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── signup.tsx
│   │   └── forgot-password.tsx
│   ├── (tabs)/                         # Main app tabs
│   │   ├── _layout.tsx                 # Tab bar configuration
│   │   ├── index.tsx                   # Home screen
│   │   ├── camera.tsx                  # Camera/upload (Sprint 2)
│   │   ├── inventory.tsx               # Inventory management (Sprint 6)
│   │   ├── analytics.tsx               # Dashboard (Sprint 8)
│   │   └── profile.tsx                 # User profile
│   ├── (modals)/                       # Modal screens
│   │   ├── _layout.tsx
│   │   ├── product-detail.tsx          # Product detail modal
│   │   ├── listing-preview.tsx         # Listing preview modal
│   │   └── settings.tsx                # Settings modal
│   ├── oauth/                          # OAuth callback handler
│   │   └── callback.tsx
│   └── dev/                            # Development utilities
│       └── theme-lab.tsx               # Theme testing
│
├── components/                          # Reusable UI components
│   ├── screen-container.tsx            # SafeArea wrapper
│   ├── themed-view.tsx                 # Theme-aware view
│   ├── haptic-tab.tsx                  # Tab with haptics
│   ├── ui/                             # Core UI components
│   │   ├── icon-symbol.tsx             # Icon mapping
│   │   ├── button.tsx                  # Button component
│   │   ├── input.tsx                   # Text input
│   │   ├── card.tsx                    # Card component
│   │   ├── modal.tsx                   # Modal wrapper
│   │   ├── loader.tsx                  # Loading spinner
│   │   ├── badge.tsx                   # Badge component
│   │   └── toast.tsx                   # Toast notifications
│   ├── auth/                           # Auth-related components
│   │   ├── login-form.tsx
│   │   ├── signup-form.tsx
│   │   └── oauth-buttons.tsx
│   ├── product/                        # Product-related components
│   │   ├── product-card.tsx
│   │   ├── product-image.tsx
│   │   └── product-info.tsx
│   ├── listing/                        # Listing-related components
│   │   ├── listing-card.tsx
│   │   ├── listing-form.tsx
│   │   └── marketplace-selector.tsx
│   └── common/                         # Common components
│       ├── header.tsx
│       ├── footer.tsx
│       └── error-boundary.tsx
│
├── hooks/                              # Custom React hooks
│   ├── use-auth.ts                     # Auth state & methods
│   ├── use-colors.ts                   # Theme colors
│   ├── use-color-scheme.ts             # Dark/light mode
│   ├── use-products.ts                 # Product queries
│   ├── use-listings.ts                 # Listing queries
│   ├── use-user-profile.ts             # User profile
│   ├── use-subscription.ts             # Subscription status
│   └── use-analytics.ts                # Analytics tracking
│
├── lib/                                # Core libraries & utilities
│   ├── _core/
│   │   ├── auth.ts                     # Auth logic
│   │   ├── api.ts                      # API client setup
│   │   ├── theme.ts                    # Theme runtime
│   │   ├── manus-runtime.ts            # Manus SDK integration
│   │   └── nativewind-pressable.ts     # NativeWind config
│   ├── theme-provider.tsx              # Theme context
│   ├── trpc.ts                         # tRPC client
│   ├── utils.ts                        # Utility functions
│   ├── constants.ts                    # App constants
│   └── types.ts                        # Shared TypeScript types
│
├── constants/                          # Application constants
│   ├── theme.ts                        # Color tokens
│   ├── oauth.ts                        # OAuth config
│   ├── const.ts                        # App constants
│   └── marketplaces.ts                 # Marketplace definitions
│
├── server/                             # Backend server
│   ├── _core/
│   │   ├── index.ts                    # Server entry point
│   │   ├── trpc.ts                     # tRPC router setup
│   │   ├── context.ts                  # tRPC context
│   │   ├── auth.ts                     # Auth middleware
│   │   ├── dataApi.ts                  # Data API layer
│   │   ├── llm.ts                      # AI/LLM integration
│   │   ├── imageGeneration.ts          # Image processing
│   │   ├── storageProxy.ts             # File storage
│   │   ├── notification.ts             # Push notifications
│   │   ├── oauth.ts                    # OAuth handlers
│   │   ├── env.ts                      # Environment config
│   │   └── types/                      # Type definitions
│   ├── routers/                        # tRPC routers
│   │   ├── auth.ts                     # Auth endpoints
│   │   ├── user.ts                     # User endpoints
│   │   ├── products.ts                 # Product endpoints
│   │   ├── listings.ts                 # Listing endpoints
│   │   ├── pricing.ts                  # Pricing endpoints
│   │   ├── subscriptions.ts            # Subscription endpoints
│   │   ├── analytics.ts                # Analytics endpoints
│   │   └── exports.ts                  # Export endpoints
│   ├── db.ts                           # Database connection
│   ├── storage.ts                      # Storage configuration
│   └── README.md                       # Backend documentation
│
├── drizzle/                            # Database schema & migrations
│   ├── schema.ts                       # Database schema
│   ├── relations.ts                    # Table relationships
│   ├── migrations/                     # Migration files
│   └── meta/                           # Migration metadata
│
├── shared/                             # Shared code (client & server)
│   ├── _core/
│   │   ├── errors.ts                   # Error types
│   │   └── validation.ts               # Shared validation
│   ├── types.ts                        # Shared types
│   └── const.ts                        # Shared constants
│
├── tests/                              # Test files
│   ├── auth.test.ts
│   ├── products.test.ts
│   ├── listings.test.ts
│   └── integration/
│
├── assets/                             # Static assets
│   └── images/
│       ├── icon.png                    # App icon
│       ├── splash-icon.png             # Splash screen
│       ├── favicon.png                 # Web favicon
│       ├── android-icon-*.png          # Android icons
│       └── ...
│
├── scripts/                            # Build & utility scripts
│   ├── generate_qr.mjs                 # QR code generator
│   ├── load-env.js                     # Environment loader
│   └── reset-project.js                # Project reset
│
├── .env.example                        # Environment variables template
├── .env.local                          # Local environment (git-ignored)
├── app.config.ts                       # Expo configuration
├── babel.config.js                     # Babel configuration
├── metro.config.js                     # Metro bundler config
├── tailwind.config.js                  # Tailwind configuration
├── theme.config.js                     # Theme tokens
├── tsconfig.json                       # TypeScript configuration
├── package.json                        # Dependencies
├── pnpm-lock.yaml                      # Lock file
├── ARCHITECTURE.md                     # This file
├── design.md                           # UI/UX design specification
├── todo.md                             # Sprint tracking
├── README.md                           # Project README
└── .gitignore                          # Git ignore rules
```

---

## Data Flow Architecture

### Authentication Flow

```
User Input
    ↓
[Login/Signup Form]
    ↓
[Auth Hook - useAuth()]
    ↓
[tRPC Auth Router]
    ↓
[Supabase Auth]
    ↓
[JWT Token + User Session]
    ↓
[AsyncStorage / SecureStore]
    ↓
[Auth Context Updated]
    ↓
[Navigation to App]
```

### Product & Listing Flow

```
Camera/Gallery
    ↓
[Image Upload]
    ↓
[Image Compression & Validation]
    ↓
[S3 Storage]
    ↓
[AI Vision Analysis]
    ↓
[Product Data Extracted]
    ↓
[Database Storage]
    ↓
[Listing Generation (per marketplace)]
    ↓
[User Review & Export]
```

### State Management Architecture

```
Global State (Zustand)
├── Auth Store
│   ├── user
│   ├── session
│   └── isAuthenticated
├── User Store
│   ├── profile
│   ├── subscription
│   └── settings
└── App Store
    ├── theme
    ├── language
    └── notifications

Server State (TanStack Query)
├── Products Query
├── Listings Query
├── Analytics Query
└── Subscription Query

Local State (useState)
├── Form inputs
├── UI interactions
└── Temporary data
```

---

## Database Schema (Drizzle ORM)

### Core Tables

| Table | Purpose | Key Fields |
|-------|---------|-----------|
| `users` | User accounts | id, email, name, subscription_tier, created_at |
| `user_profiles` | Extended user info | id, user_id, bio, avatar_url, preferences |
| `subscriptions` | Subscription records | id, user_id, tier, status, renews_at |
| `products` | Product inventory | id, user_id, name, category, condition, created_at |
| `product_photos` | Product images | id, product_id, url, is_primary, uploaded_at |
| `listings` | Marketplace listings | id, product_id, marketplace, title, description, price |
| `pricing_history` | Price tracking | id, product_id, quick_price, recommended_price, premium_price |
| `exports` | Export records | id, user_id, format, marketplace, created_at |
| `analytics_events` | User activity | id, user_id, event_type, metadata, timestamp |
| `api_keys` | OAuth tokens | id, user_id, provider, token, refresh_token |

---

## API Architecture (tRPC)

### Router Structure

```typescript
// Root router
export const appRouter = router({
  auth: authRouter,           // Login, signup, logout
  user: userRouter,           // Profile, settings
  products: productsRouter,   // CRUD products
  listings: listingsRouter,   // Generate, edit listings
  pricing: pricingRouter,     // Price suggestions
  subscriptions: subscriptionsRouter,  // Subscription management
  analytics: analyticsRouter, // User analytics
  exports: exportsRouter,     // Export listings
});
```

### Authentication

- **Method:** Supabase JWT + Session Tokens
- **Storage:** SecureStore (credentials), AsyncStorage (session)
- **Providers:** Email/Password, Google OAuth, Apple OAuth
- **MFA:** Optional for premium users

---

## Security Architecture

### Authentication & Authorization

- ✅ JWT-based authentication with Supabase
- ✅ Secure token storage in device keychain
- ✅ OAuth 2.0 for social login
- ✅ Role-based access control (RBAC)
- ✅ Rate limiting on API endpoints

### Data Protection

- ✅ HTTPS/TLS for all API communication
- ✅ Encrypted storage for sensitive data
- ✅ Input validation & sanitization
- ✅ SQL injection prevention (Drizzle ORM)
- ✅ XSS protection

### API Security

- ✅ tRPC type safety (no runtime type mismatches)
- ✅ Zod validation on all inputs
- ✅ CORS configuration
- ✅ Request signing for sensitive operations
- ✅ Audit logging for critical actions

---

## State Management Strategy

### Zustand (Global State)

Used for:
- Authentication state (user, session, tokens)
- User preferences (theme, language, notifications)
- Subscription status
- App-wide settings

**Why Zustand?**
- Minimal boilerplate
- No provider hell
- Excellent TypeScript support
- Small bundle size
- Easy to persist to AsyncStorage

### TanStack Query (Server State)

Used for:
- Products list
- Listings data
- Analytics data
- Subscription details
- User profile

**Why TanStack Query?**
- Automatic caching & invalidation
- Background refetching
- Optimistic updates
- Pagination support
- Built-in error handling

### React Context (Theme)

Used for:
- Dark/light mode switching
- Color token distribution
- Font scaling

---

## Performance Optimization

### Image Optimization

- Lazy loading with placeholder
- Progressive JPEG
- WebP format on supported platforms
- Image compression before upload
- CDN delivery via S3

### Code Splitting

- Route-based splitting with Expo Router
- Lazy component loading
- Dynamic imports for heavy modules

### Caching Strategy

- HTTP caching headers
- TanStack Query caching
- AsyncStorage for user preferences
- Image caching with Expo Image

### Bundle Size

- Tree-shaking unused code
- Minification in production
- Dynamic imports for optional features
- Lazy loading of heavy dependencies

---

## Error Handling & Logging

### Error Strategy

- Global error boundary component
- tRPC error handling middleware
- User-friendly error messages
- Detailed server-side logging

### Logging

- Client-side: Console + Analytics
- Server-side: Structured logging
- Error tracking: Sentry (optional)
- Analytics: Custom events

---

## Testing Strategy

### Unit Tests (Vitest)

- Utility functions
- Hooks (with mocking)
- Validation logic
- State management

### Integration Tests

- API endpoints
- Database queries
- Auth flows

### E2E Tests (Future)

- Complete user journeys
- Cross-platform testing
- Performance benchmarks

---

## Deployment Architecture

### Development

- Local Expo development server
- Metro bundler for fast refresh
- Hot module reloading

### Staging

- Expo EAS Build (iOS/Android)
- Staging backend environment
- Test database

### Production

- Expo EAS Build for app stores
- Cloud Run for backend (Node.js)
- PostgreSQL on Supabase
- S3 for file storage
- CDN for static assets

---

## Scalability Considerations

### Horizontal Scaling

- Stateless API servers (Express)
- Database connection pooling
- Load balancing
- Redis caching (future)

### Vertical Scaling

- Database query optimization
- Index strategy
- Pagination for large datasets
- Background job queues (future)

### Monitoring

- Error tracking
- Performance monitoring
- User analytics
- Uptime monitoring

---

## Dependencies & Rationale

| Package | Version | Rationale |
|---------|---------|-----------|
| React Native | 0.81.5 | Latest stable with new architecture support |
| Expo | 54.0 | Managed React Native with OTA updates |
| Expo Router | 6.0 | File-based routing, better DX |
| TypeScript | 5.9 | Type safety, better IDE support |
| NativeWind | 4.2.1 | Tailwind CSS for React Native |
| Zustand | Latest | Minimal state management |
| TanStack Query | 5.90.12 | Server state management |
| tRPC | 11.7.2 | End-to-end type safety |
| Drizzle | 0.44.7 | Type-safe ORM |
| Supabase | - | Auth + Database |
| Express | 4.22.1 | Lightweight HTTP server |

---

## Next Steps

1. ✅ Architecture defined
2. ⏳ Design specification (design.md)
3. ⏳ Database schema implementation
4. ⏳ Authentication system
5. ⏳ User profile & settings
6. ⏳ Subscription architecture
7. ⏳ Navigation & theme
8. ⏳ Testing & documentation

---

**Last Updated:** June 28, 2026
**Status:** Sprint 1 Planning
**Version:** 1.0.0
