# Marketplace AI - UI/UX Design Specification

## Design Philosophy

**Minimal. Modern. Premium. Fast.**

The app should feel like a first-party iOS app—clean, intuitive, and delightful. Every interaction should feel intentional and responsive. The design prioritizes **one-handed usage** on mobile devices and works seamlessly across iOS, Android, and web.

---

## Screen Architecture

### Authentication Screens (Not in Sprint 1, but architecture defined)

| Screen | Purpose | Key Elements |
|--------|---------|--------------|
| **Splash** | App launch | Logo, loading indicator |
| **Login** | Email/password entry | Email input, password input, forgot password link |
| **Sign Up** | New account creation | Email, password, confirm password, terms checkbox |
| **OAuth** | Social login | Google button, Apple button, email fallback |
| **Forgot Password** | Password reset | Email input, reset link sent confirmation |
| **MFA** | Two-factor auth | Code input, resend option |

### Main App Screens (Sprint 1)

#### 1. **Home Screen** (Tab: Home)
- **Purpose:** Dashboard and quick actions
- **Layout:** Portrait, scrollable
- **Key Elements:**
  - Welcome header with user name
  - Quick stats cards (products, listings, potential profit)
  - Recent activity feed
  - "Upload New Product" CTA button
  - Quick access to popular features
- **Interactions:** Pull-to-refresh, tap cards to navigate

#### 2. **Camera/Upload Screen** (Tab: Camera) - Sprint 2
- **Purpose:** Capture or select product photos
- **Layout:** Full-screen camera with overlay controls
- **Key Elements:**
  - Camera preview
  - Capture button (large, centered)
  - Gallery picker button
  - Flash toggle
  - Flip camera button
  - Gallery preview strip

#### 3. **Inventory Screen** (Tab: Inventory) - Sprint 6
- **Purpose:** View and manage product inventory
- **Layout:** List view with search/filter
- **Key Elements:**
  - Search bar
  - Filter options (category, condition, status)
  - Product cards (image, name, quantity, status)
  - Add product button
  - Bulk actions menu

#### 4. **Analytics/Dashboard Screen** (Tab: Analytics) - Sprint 8
- **Purpose:** View sales metrics and insights
- **Layout:** Scrollable dashboard
- **Key Elements:**
  - Key metrics cards (revenue, listings, conversion rate)
  - Charts (sales trend, category breakdown)
  - Recent activity
  - Recommendations

#### 5. **Profile Screen** (Tab: Profile)
- **Purpose:** User account and settings
- **Layout:** Scrollable profile
- **Key Elements:**
  - User avatar and name
  - Subscription status badge
  - Menu items (Settings, Preferences, Help, Logout)
  - Account info section

#### 6. **Settings Modal**
- **Purpose:** App configuration and preferences
- **Layout:** Scrollable modal
- **Key Elements:**
  - Theme toggle (Light/Dark)
  - Language selection
  - Notification preferences
  - Privacy & security
  - About & version
  - Logout button

#### 7. **Product Detail Modal**
- **Purpose:** View and edit product information
- **Layout:** Modal with scrollable content
- **Key Elements:**
  - Product images carousel
  - Product info (name, category, condition, etc.)
  - AI-detected details
  - Edit button
  - Delete button

#### 8. **Listing Preview Modal**
- **Purpose:** Preview marketplace listings
- **Layout:** Modal with tabs per marketplace
- **Key Elements:**
  - Marketplace tabs (Vinted, eBay, Etsy, etc.)
  - Listing preview
  - Edit button
  - Copy/Export buttons

---

## Color Palette

### Light Mode

| Token | Color | Usage |
|-------|-------|-------|
| **Primary** | `#0a7ea4` | Buttons, links, accents |
| **Background** | `#ffffff` | Screen background |
| **Surface** | `#f5f5f5` | Cards, elevated surfaces |
| **Foreground** | `#11181c` | Primary text |
| **Muted** | `#687076` | Secondary text, hints |
| **Border** | `#e5e7eb` | Dividers, borders |
| **Success** | `#22c55e` | Success states |
| **Warning** | `#f59e0b` | Warning states |
| **Error** | `#ef4444` | Error states |

### Dark Mode

| Token | Color | Usage |
|-------|-------|-------|
| **Primary** | `#0a7ea4` | Buttons, links, accents (same) |
| **Background** | `#151718` | Screen background |
| **Surface** | `#1e2022` | Cards, elevated surfaces |
| **Foreground** | `#ecedee` | Primary text |
| **Muted** | `#9ba1a6` | Secondary text, hints |
| **Border** | `#334155` | Dividers, borders |
| **Success** | `#4ade80` | Success states |
| **Warning** | `#fbbf24` | Warning states |
| **Error** | `#f87171` | Error states |

---

## Typography

### Font Stack

- **Primary:** System font (SF Pro Display on iOS, Roboto on Android)
- **Fallback:** -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto

### Text Styles

| Style | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| **Display** | 32px | 700 | 1.2 | Screen titles |
| **Heading 1** | 28px | 700 | 1.2 | Section titles |
| **Heading 2** | 24px | 600 | 1.3 | Subsection titles |
| **Heading 3** | 20px | 600 | 1.3 | Card titles |
| **Body Large** | 18px | 400 | 1.5 | Large body text |
| **Body** | 16px | 400 | 1.5 | Default body text |
| **Body Small** | 14px | 400 | 1.5 | Secondary text |
| **Caption** | 12px | 400 | 1.4 | Captions, hints |
| **Overline** | 11px | 600 | 1.3 | Labels, badges |

---

## Component Library

### Buttons

#### Primary Button
- **Background:** Primary color
- **Text:** White
- **Padding:** 12px horizontal, 10px vertical
- **Border Radius:** 8px
- **Press State:** Scale 0.97, opacity 0.9
- **Haptic:** Light impact

#### Secondary Button
- **Background:** Surface color
- **Text:** Foreground color
- **Border:** 1px border
- **Padding:** 12px horizontal, 10px vertical
- **Border Radius:** 8px
- **Press State:** Opacity 0.7

#### Icon Button
- **Background:** Transparent
- **Icon Size:** 24px
- **Press State:** Opacity 0.6
- **Haptic:** None

### Cards

#### Product Card
- **Layout:** Image on top, info below
- **Spacing:** 12px padding
- **Border Radius:** 12px
- **Shadow:** Subtle (iOS) / Elevation 2 (Android)
- **Press State:** Opacity 0.7

#### Stats Card
- **Layout:** Icon + value + label
- **Spacing:** 16px padding
- **Border Radius:** 12px
- **Background:** Surface color

### Input Fields

#### Text Input
- **Height:** 44px (minimum touch target)
- **Padding:** 12px horizontal, 10px vertical
- **Border:** 1px border
- **Border Radius:** 8px
- **Focus State:** Primary color border
- **Placeholder:** Muted text

#### Search Input
- **Height:** 40px
- **Icon:** Search icon on left
- **Clear Button:** On right when focused
- **Border Radius:** 20px

### Lists

#### Product List
- **Item Height:** 100px (image + text)
- **Spacing:** 8px between items
- **Separator:** 1px border
- **Press State:** Opacity 0.7

#### Activity Feed
- **Item Height:** Variable
- **Spacing:** 12px between items
- **Avatar:** 40px circular
- **Text:** 2-line truncation

### Modals

#### Bottom Sheet Modal
- **Height:** 60-90% of screen
- **Border Radius:** 20px top corners
- **Drag Handle:** Visible at top
- **Background:** Blur effect on iOS
- **Animation:** Slide up from bottom

#### Full Screen Modal
- **Height:** Full screen
- **Header:** Close button on left/right
- **Animation:** Fade in

---

## Navigation Structure

### Tab Bar (5 Tabs)

```
┌─────────────────────────────────────┐
│  Home  │ Camera │ Inventory │ Analytics │ Profile │
└─────────────────────────────────────┘
```

- **Active Tab:** Primary color icon + label
- **Inactive Tab:** Muted icon + label
- **Height:** 56px + safe area
- **Background:** Surface color
- **Border Top:** 1px border

### Navigation Hierarchy

```
Root
├── (tabs)
│   ├── Home
│   ├── Camera
│   ├── Inventory
│   ├── Analytics
│   └── Profile
├── (modals)
│   ├── Product Detail
│   ├── Listing Preview
│   ├── Settings
│   ├── Product Edit
│   └── Export Options
└── (auth) [Not in Sprint 1]
    ├── Login
    ├── Signup
    └── Forgot Password
```

---

## Interaction Patterns

### Press Feedback

| Element | Feedback | Duration |
|---------|----------|----------|
| **Primary Button** | Scale 0.97 + haptic | 80ms |
| **Secondary Button** | Opacity 0.7 | 80ms |
| **Card/List Item** | Opacity 0.7 | 80ms |
| **Icon Button** | Opacity 0.6 | 80ms |
| **Tab** | Color change + haptic | 100ms |

### Haptic Feedback

| Context | Type | Intensity |
|---------|------|-----------|
| **Button Tap** | Impact | Light |
| **Tab Switch** | Impact | Light |
| **Success** | Notification | Success |
| **Error** | Notification | Error |
| **Toggle** | Impact | Medium |

### Loading States

- **Skeleton Loading:** Placeholder shimmer
- **Spinner:** Centered circular loader
- **Inline Loading:** Small spinner in button
- **Full Screen:** Overlay with spinner

### Empty States

- **Empty List:** Icon + message + CTA
- **No Results:** Search icon + "No results found"
- **Error State:** Error icon + message + retry button

---

## Spacing System

| Scale | Value | Usage |
|-------|-------|-------|
| **xs** | 4px | Micro spacing |
| **sm** | 8px | Small gaps |
| **md** | 12px | Default spacing |
| **lg** | 16px | Medium spacing |
| **xl** | 20px | Large spacing |
| **2xl** | 24px | Extra large spacing |
| **3xl** | 32px | Section spacing |

---

## Animation Guidelines

### Principles

- **Duration:** 80-300ms for interactions, up to 400ms for transitions
- **Easing:** Prefer `withTiming` with ease-out
- **Scale:** 0.95-0.98 range (never below 0.9)
- **Subtlety:** Animations should enhance, not distract

### Common Animations

| Animation | Duration | Easing |
|-----------|----------|--------|
| **Button Press** | 80ms | ease-out |
| **Modal Slide** | 300ms | ease-out |
| **Fade In** | 250ms | ease-out |
| **Opacity Change** | 150ms | ease-out |

---

## Dark Mode Implementation

- **Automatic:** System preference detection
- **Manual Toggle:** Settings screen
- **Colors:** Use theme tokens (no `dark:` prefix needed)
- **Images:** Same assets for both modes
- **Transitions:** Smooth color transition (200ms)

---

## Accessibility

### Touch Targets

- **Minimum:** 44x44 points (iOS) / 48x48 dp (Android)
- **Spacing:** 8px minimum between targets
- **Buttons:** Always >= 44px

### Text

- **Minimum Size:** 16px for body text
- **Contrast:** WCAG AA (4.5:1 for text)
- **Line Height:** >= 1.5x font size

### Semantics

- **Labels:** All inputs have labels
- **Descriptions:** Icons have descriptions
- **Hierarchy:** Proper heading hierarchy

---

## Responsive Design

### Breakpoints

| Device | Width | Orientation |
|--------|-------|-------------|
| **Mobile** | < 600px | Portrait |
| **Tablet** | 600-1024px | Portrait/Landscape |
| **Desktop** | > 1024px | Landscape |

### Adaptations

- **Mobile:** Single column, full width
- **Tablet:** 2-column layout, larger touch targets
- **Desktop:** 3-column layout, desktop optimizations

---

## Key User Flows

### 1. Upload Product Flow
```
Home Screen
  ↓ [Tap "Upload New Product"]
Camera Screen
  ↓ [Capture/Select Photo]
Product Detail Screen
  ↓ [AI Analysis + Manual Edits]
Marketplace Selection
  ↓ [Select Marketplaces]
Listing Preview
  ↓ [Review & Publish]
Success Confirmation
```

### 2. View Inventory Flow
```
Home Screen
  ↓ [Tap "Inventory" Tab]
Inventory List
  ↓ [Tap Product]
Product Detail Modal
  ↓ [View/Edit Info]
Listing Preview
  ↓ [View Generated Listings]
```

### 3. Settings Flow
```
Profile Tab
  ↓ [Tap Settings Icon]
Settings Modal
  ↓ [Toggle Theme/Preferences]
Changes Saved
```

---

## Brand Identity

### Logo

- **Style:** Modern, minimal, professional
- **Usage:** App icon, splash screen, header
- **Colors:** Primary color on white/dark background

### Tone of Voice

- **Professional:** Trustworthy, expert
- **Friendly:** Approachable, helpful
- **Clear:** Simple, direct language
- **Empowering:** User-focused, action-oriented

### Imagery

- **Product Photos:** High quality, well-lit
- **Icons:** Consistent style, 24px base size
- **Illustrations:** Minimal, modern style

---

## Performance Targets

- **App Launch:** < 2 seconds
- **Screen Transition:** < 300ms
- **Image Load:** < 1 second
- **List Scroll:** 60 FPS
- **API Response:** < 2 seconds

---

## Testing Checklist

- [ ] All buttons are 44x44 minimum
- [ ] Text contrast meets WCAG AA
- [ ] Dark mode colors are correct
- [ ] Animations are smooth (60 FPS)
- [ ] Haptic feedback works on iOS/Android
- [ ] Responsive on mobile/tablet/desktop
- [ ] All flows work end-to-end
- [ ] Error states are clear
- [ ] Loading states are visible
- [ ] Empty states are helpful

---

**Last Updated:** June 28, 2026
**Status:** Sprint 1 Design
**Version:** 1.0.0
