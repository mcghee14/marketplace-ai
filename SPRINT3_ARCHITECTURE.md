# Sprint 3 Architecture: Multi-Channel Cross-Listing

## Overview

Sprint 3 implements a **platform-agnostic connector framework** that enables users to list products across eBay, Etsy, Mercari, Poshmark, and Vinted from a single inventory. The system handles OAuth authentication, listing synchronization, inventory management, and real-time updates across all platforms.

---

## Platform Support Matrix

| Platform | OAuth | API | Listing Sync | Inventory Sync | Order Sync | Notes |
|----------|-------|-----|--------------|----------------|-----------|-------|
| **eBay** | ✅ | ✅ | ✅ | ✅ | ✅ | Full API support, complex auth |
| **Etsy** | ✅ | ✅ | ✅ | ✅ | ✅ | Shop-based, good documentation |
| **Mercari** | ✅ | ✅ | ✅ | ✅ | ⚠️ | Limited API, reverse-engineered |
| **Poshmark** | ✅ | ✅ | ✅ | ✅ | ⚠️ | Mobile-first, limited API |
| **Vinted** | ✅ | ✅ | ✅ | ✅ | ⚠️ | EU-focused, newer API |

---

## Core Architecture

### 1. Platform Connector Framework

```
┌─────────────────────────────────────────┐
│     Marketplace AI Core (Supabase)      │
│  - User Accounts                        │
│  - Product Inventory                    │
│  - Listing Templates                    │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│   Platform Connector Framework          │
│  - Abstract Connector Interface         │
│  - OAuth Manager                        │
│  - Credential Storage (Encrypted)       │
│  - Rate Limiting & Retry Logic          │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│   Platform-Specific Connectors          │
├─────────────────────────────────────────┤
│  eBay Connector    │ Etsy Connector     │
│  Mercari Connector │ Poshmark Connector │
│  Vinted Connector                       │
└─────────────────────────────────────────┘
           ↓
┌─────────────────────────────────────────┐
│   Platform APIs (External)              │
│  - eBay Trading/Selling API             │
│  - Etsy Listings API                    │
│  - Mercari API                          │
│  - Poshmark API                         │
│  - Vinted API                           │
└─────────────────────────────────────────┘
```

### 2. Database Schema Additions

#### `platform_connections` Table
```sql
CREATE TABLE platform_connections (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  platform VARCHAR(50) NOT NULL, -- 'ebay', 'etsy', 'mercari', 'poshmark', 'vinted'
  account_name VARCHAR(255),
  credentials_encrypted TEXT, -- Encrypted OAuth tokens
  is_active BOOLEAN DEFAULT true,
  connected_at TIMESTAMP,
  last_synced_at TIMESTAMP,
  sync_status VARCHAR(50), -- 'idle', 'syncing', 'error'
  error_message TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE platform_listings (
  id UUID PRIMARY KEY,
  product_id UUID NOT NULL,
  platform VARCHAR(50) NOT NULL,
  platform_listing_id VARCHAR(255),
  platform_url VARCHAR(500),
  title VARCHAR(500),
  description TEXT,
  price DECIMAL(10, 2),
  quantity INT,
  status VARCHAR(50), -- 'active', 'sold', 'delisted', 'error'
  last_synced_at TIMESTAMP,
  created_at TIMESTAMP,
  updated_at TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE platform_sync_logs (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL,
  platform VARCHAR(50),
  action VARCHAR(50), -- 'create', 'update', 'delete', 'sync_inventory'
  status VARCHAR(50), -- 'success', 'failed', 'pending'
  details JSONB,
  error_message TEXT,
  created_at TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

#### `products` Table Additions
```sql
ALTER TABLE products ADD COLUMN (
  cross_list_enabled BOOLEAN DEFAULT true,
  sync_to_platforms JSONB, -- ['ebay', 'etsy', 'mercari']
  platform_sync_status JSONB -- { 'ebay': 'synced', 'etsy': 'pending' }
);
```

### 3. Connector Interface

```typescript
interface IPlatformConnector {
  // Authentication
  getAuthUrl(): string;
  exchangeAuthCode(code: string): Promise<OAuthToken>;
  refreshToken(token: OAuthToken): Promise<OAuthToken>;
  
  // Listing Management
  createListing(product: Product): Promise<PlatformListing>;
  updateListing(listingId: string, updates: Partial<Product>): Promise<void>;
  deleteListing(listingId: string): Promise<void>;
  getListing(listingId: string): Promise<PlatformListing>;
  
  // Inventory Management
  updateInventory(listingId: string, quantity: number): Promise<void>;
  syncInventory(listings: PlatformListing[]): Promise<SyncResult>;
  
  // Orders
  getOrders(since?: Date): Promise<Order[]>;
  getOrder(orderId: string): Promise<Order>;
  
  // Validation
  validateListing(product: Product): ValidationResult;
  getPlatformLimits(): PlatformLimits;
}
```

### 4. State Management (Zustand)

```typescript
interface PlatformStore {
  connections: PlatformConnection[];
  listings: PlatformListing[];
  syncStatus: Record<string, SyncStatus>;
  
  // Connection Management
  addConnection(platform: string, credentials: OAuthToken): void;
  removeConnection(connectionId: string): void;
  getConnection(platform: string): PlatformConnection | null;
  
  // Listing Management
  createCrossListing(product: Product, platforms: string[]): void;
  updateCrossListing(productId: string, updates: Partial<Product>): void;
  deleteCrossListing(productId: string): void;
  
  // Sync Management
  syncInventory(platforms?: string[]): void;
  getSyncStatus(platform: string): SyncStatus;
}
```

---

## Implementation Plan

### Phase 1: Platform Connector Framework (Days 1-2)
- [ ] Create abstract connector interface
- [ ] Implement OAuth manager with token encryption
- [ ] Build credential storage system
- [ ] Add rate limiting and retry logic
- [ ] Create platform sync logs

### Phase 2: eBay & Etsy Integration (Days 3-5)
- [ ] Implement eBay connector (OAuth, listing creation, inventory sync)
- [ ] Implement Etsy connector (OAuth, listing creation, inventory sync)
- [ ] Build connection UI (OAuth flow)
- [ ] Test listing creation and updates

### Phase 3: Mercari, Poshmark, Vinted (Days 6-7)
- [ ] Implement Mercari connector
- [ ] Implement Poshmark connector
- [ ] Implement Vinted connector
- [ ] Test all platforms

### Phase 4: Real-Time Sync & Dashboard (Days 8-9)
- [ ] Implement real-time inventory sync
- [ ] Build multi-channel dashboard
- [ ] Add sync status indicators
- [ ] Create analytics view

### Phase 5: Testing & Polish (Days 10)
- [ ] End-to-end testing
- [ ] Error handling and recovery
- [ ] Performance optimization
- [ ] Documentation

---

## Key Features

### 1. One-Click Cross-Listing
- Select product → Choose platforms → Auto-generate listings → Publish to all

### 2. Intelligent Inventory Management
- Quantity decreases on ANY platform → Automatically updates all other platforms
- Out of stock on one platform → Delists from all others
- Real-time sync with configurable frequency

### 3. Listing Template System
- Create platform-specific templates
- Auto-fill common fields
- Customize descriptions per platform
- Maintain brand consistency

### 4. Multi-Channel Dashboard
- View all listings across platforms
- See sales and performance metrics
- Manage inventory from one place
- Track sync status and errors

### 5. Order Aggregation
- View orders from all platforms
- Unified order management
- Automatic fulfillment tracking

---

## Security Considerations

1. **OAuth Token Encryption**
   - Store tokens encrypted in database
   - Use environment-based encryption keys
   - Rotate tokens regularly

2. **Rate Limiting**
   - Respect platform API rate limits
   - Queue requests intelligently
   - Exponential backoff on failures

3. **Error Handling**
   - Graceful degradation if one platform fails
   - Retry logic with exponential backoff
   - User notifications for sync failures

4. **Data Validation**
   - Validate listings before sending to platforms
   - Check platform-specific requirements
   - Sanitize descriptions and titles

---

## Platform-Specific Notes

### eBay
- Uses OAuth 2.0 with User Consent flow
- Trading API for listings, Selling API for inventory
- Rate limits: 5000 calls/hour
- Requires Application ID and Cert ID

### Etsy
- OAuth 2.0 with Shop scope
- Listings API v3
- Rate limits: 10 requests/second
- Requires Shop ID

### Mercari
- Reverse-engineered API (unofficial)
- No official OAuth
- Rate limits: Strict, ~100 requests/minute
- Requires user token from mobile app

### Poshmark
- Mobile-first platform
- Limited official API
- Unofficial API available
- Rate limits: Conservative

### Vinted
- EU-focused marketplace
- Official API available
- OAuth 2.0
- Rate limits: 100 requests/minute

---

## Testing Strategy

1. **Unit Tests**
   - Connector interface implementations
   - Token encryption/decryption
   - Rate limiting logic

2. **Integration Tests**
   - OAuth flows for each platform
   - Listing creation and updates
   - Inventory sync

3. **End-to-End Tests**
   - Create product → Cross-list to all platforms → Update inventory → Verify sync
   - Delete product → Verify delisting on all platforms
   - Simulate platform API failures → Verify error handling

---

## Success Metrics

- ✅ Users can connect to all 5 platforms
- ✅ Cross-list products to multiple platforms in <5 seconds
- ✅ Inventory syncs across all platforms within 30 seconds
- ✅ 99.9% uptime for sync operations
- ✅ <1% listing creation failure rate
- ✅ Support for 10,000+ concurrent listings

---

## Next Steps

1. Finalize platform API credentials and documentation
2. Set up development accounts on all platforms
3. Begin Phase 1 implementation (connector framework)
4. Build OAuth flows for each platform
