# ANATOMY AI — PHASE 2 FRONTEND DEVELOPMENT PROPOSAL

**Status:** Ready for Approval  
**Target Date:** 4-6 weeks  
**Complexity:** High (design + development)  
**Team:** 1 Frontend Developer

---

## VISION

Create a **premium medical education platform** that feels professional, modern, and trustworthy. Every pixel should communicate expertise and care for the learning experience.

Design Priority: **Beauty + Usability + Performance**

---

## PROPOSED PAGES & FEATURES

### 1. STUDENT DASHBOARD (Enhanced)

**Purpose:** Home page after login - quick overview of learning

**Components:**
- Welcome message with user name
- Progress summary (3 cards):
  - Systems completed (e.g., "5 of 9")
  - Overall progress (percentage with visual bar)
  - Learning streak (days)
- Quick stats section
- "Continue Learning" - last accessed topic
- "Recommended Topics" - 3-4 suggestions based on progress
- Quick links to Systems, Search, Progress

**Design:**
- Clean grid layout (mobile: 1 col, tablet: 2 col, desktop: 3 col)
- Large, readable stats
- Smooth progress bars with animations
- Call-to-action buttons
- Light, welcoming color scheme

---

### 2. ANATOMY SYSTEMS BROWSING

**Purpose:** Explore 9 anatomy systems (Cardiovascular, Respiratory, etc.)

**Features:**
- System cards (image, name, description, topic count)
- Color-coded by system (red for cardio, cyan for respiratory, etc.)
- Filter by difficulty
- Language support
- Clicking system shows all topics for that system
- Link to system detail view

**Design:**
- 3-column grid layout (responsive)
- Large, beautiful system cards
- Hover effects (subtle lift, shadow)
- System-specific colors
- Professional illustrations or icons

---

### 3. ANATOMY TOPICS BROWSING

**Purpose:** Browse all topics, optionally filtered by system

**Features:**
- List/grid view toggle
- Pagination (10 topics per page)
- Filter by:
  - System (dropdown)
  - Difficulty (BEGINNER, INTERMEDIATE, ADVANCED)
  - Language
- Sort by name or date
- Search integration
- Show progress status (not started, in progress, completed)
- Quick preview on hover

**Design:**
- Topic cards with:
  - Title and description preview
  - System badge (color-coded)
  - Difficulty indicator (3 stars)
  - Progress bar
- Smooth transitions
- Clear call-to-action (learn more)

---

### 4. TOPIC DETAIL / LEARNING PAGE

**Purpose:** Main learning interface - display topic content and 3D placeholder

**Layout:**
```
┌─────────────────────────────────────┐
│ Header: System > Topic              │
├─────────────┬───────────────────────┤
│             │                       │
│  3D Viewer  │   Content             │
│  (Placeholder)  Description, Notes │
│             │   Structures List    │
│             │   Related Topics     │
│             │                       │
├─────────────┼───────────────────────┤
│ Mark Complete Button                │
└─────────────────────────────────────┘
```

**Components:**
- Breadcrumb navigation
- Topic title and description
- 3D viewer placeholder (Coming Soon - Phase 2C)
- Structures list (anatomical parts in topic)
- Related topics (links)
- Learning notes section
- Progress indicator
- Mark complete button
- Next topic suggestion

**Design:**
- Professional medical aesthetic
- Clear content hierarchy
- Readable typography (18px+)
- Adequate whitespace
- Smooth scrolling
- Responsive layout (3D viewer adjusts on mobile)

---

### 5. ANATOMY SEARCH

**Purpose:** Find anatomy content across all types

**Features:**
- Search input with real-time suggestions
- Results show:
  - **Systems:** Name, topic count
  - **Topics:** Title, system, difficulty
  - **Structures:** Name, related system, scale level
- Filters:
  - Type (all, systems, topics, structures)
  - System
  - Difficulty
  - Language
- Pagination for each result type
- No results message with suggestions

**Design:**
- Prominent search bar (fixed or top of page)
- Organized result sections
- Color-coded results (by type or system)
- Clear formatting
- Fast, responsive UI

---

### 6. LEARNING PROGRESS DASHBOARD

**Purpose:** Track and visualize learning journey

**Components:**
- Overall statistics:
  - Total topics completed
  - Overall percentage
  - Learning streak
  - Time spent
- Progress by system:
  - 9 cards, one per system
  - Completion percentage
  - Topics completed / total
  - Quick action link
- Recent activity:
  - Last 5 topics accessed
  - Timestamps
  - Resumable
- Achievements/milestones (optional):
  - First 5 topics
  - System completions
  - Badges

**Design:**
- Dashboard-style layout
- Clear metrics
- Beautiful charts/graphs (optional)
- Progress bars
- System-specific colors
- Encouraging, not overwhelming

---

### 7. INTERACTIVE 3D ANATOMY EXPLORER (Phase 2C)

**Purpose:** View and interact with 3D anatomical models (Deferred to Phase 2C)

**Placeholder (Phase 2A-B):**
- Coming Soon message
- Description of feature
- Expected timeline
- Link to continue with 2D content

**Future Implementation (Phase 2C):**
- Three.js + React Three Fiber
- 3D model viewer
- Rotate, zoom, pan controls
- System/structure selection
- Label highlighting
- Annotation display
- Multiple viewing angles
- Cross-section view

---

## DESIGN SYSTEM SPECIFICATION

### Color Palette (Professional Medical)

**Primary:**
- Brand Blue: #2563EB - Main actions, links
- Dark Blue: #1E40AF - Hover, active states
- Light Blue: #DBEAFE - Backgrounds, hover backgrounds

**System Colors (Anatomy-Specific):**
- Cardiovascular: #DC2626 (Red) - Blood, circulation
- Respiratory: #0891B2 (Cyan) - Lungs, oxygen
- Skeletal: #A16207 (Amber) - Bones
- Muscular: #EA580C (Orange) - Strength, activity
- Nervous: #7C3AED (Violet) - Brain, neurons
- Endocrine: #DB2777 (Pink) - Glands, hormones
- Digestive: #B45309 (Brown) - Organs, digestion
- Integumentary: #DC2626 (Red) - Skin
- Lymphatic: #0369A1 (Blue-900) - Immunity

**Neutral:**
- White: #FFFFFF
- Backgrounds: #F9FAFB, #F3F4F6
- Borders: #E5E7EB, #D1D5DB
- Text: #374151 (primary), #6B7280 (secondary)
- Headings: #111827

**Semantic:**
- Success: #10B981 (Green) - Completed, achieved
- Warning: #F59E0B (Amber) - Caution, important
- Error: #EF4444 (Red) - Errors, issues
- Info: #3B82F6 (Blue) - Information

### Typography

**Type Scale:**
- h1: 48px / bold / headings
- h2: 36px / bold / section titles
- h3: 28px / semibold / subsections
- h4: 20px / semibold / card titles
- Body: 16px / regular / main text
- Small: 14px / regular / secondary
- Caption: 12px / regular / labels

**Font:**
System fonts: `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto`

### Component Patterns

**Button Variants:**
- Primary (blue background, white text)
- Secondary (gray background, gray text)
- Outline (transparent, blue border)
- Ghost (transparent, text only)
- Disabled (gray, opacity 50%)

**Cards:**
- Padding: 24px
- Border radius: 12px
- Shadow: 0 1px 3px rgba(0,0,0,0.1)
- Hover: shadow-lg, slight scale

**Forms:**
- Input height: 44px (touch-friendly)
- Border: 1px solid #E5E7EB
- Focus: blue border, blue shadow
- Labels: 14px bold, above input

**Spacing:**
8px grid system (8, 16, 24, 32, 48px)

---

## FOLDER STRUCTURE (Detailed)

```
apps/web/src/
├── components/
│   ├── common/
│   │   ├── Button.tsx                 // Button component with variants
│   │   ├── Card.tsx                   // Card wrapper with header/body/footer
│   │   ├── Input.tsx                  // Form input field
│   │   ├── Select.tsx                 // Dropdown select
│   │   ├── Modal.tsx                  // Modal dialog
│   │   ├── Tabs.tsx                   // Tab navigation
│   │   ├── Badge.tsx                  // Status/tag badge
│   │   ├── Loading.tsx                // Loading skeleton
│   │   ├── ErrorBoundary.tsx          // Error handling
│   │   └── Pagination.tsx             // Pagination controls
│   │
│   ├── layout/
│   │   ├── Header.tsx                 // Top navigation bar
│   │   ├── Sidebar.tsx                // Left sidebar navigation
│   │   ├── Footer.tsx                 // Footer
│   │   ├── MainLayout.tsx             // Main layout wrapper
│   │   ├── AuthLayout.tsx             // Auth pages layout
│   │   └── DashboardLayout.tsx        // Dashboard layout
│   │
│   ├── anatomy/
│   │   ├── SystemCard.tsx             // System display card
│   │   ├── TopicCard.tsx              // Topic display card
│   │   ├── StructureCard.tsx          // Structure display
│   │   ├── AnatomyHeader.tsx          // Content header with breadcrumb
│   │   ├── LearningProgress.tsx       // Progress indicator
│   │   ├── DifficultyBadge.tsx        // Difficulty indicator
│   │   └── SystemBadge.tsx            // System color badge
│   │
│   ├── forms/
│   │   ├── SearchForm.tsx             // Search input with autocomplete
│   │   ├── FilterForm.tsx             // Filter controls
│   │   └── FormComponents.tsx         // Input, Select wrappers
│   │
│   ├── LanguageSelector.tsx           // Language switcher (existing)
│   └── ProtectedRoute.tsx             // Auth wrapper (existing)
│
├── pages/
│   ├── LandingPage.tsx                // Landing (existing)
│   ├── LoginPage.tsx                  // Login (existing)
│   ├── RegisterPage.tsx               // Register (existing)
│   ├── DashboardPage.tsx              // Dashboard (enhanced)
│   ├── SystemsPage.tsx                // Systems browsing
│   ├── TopicsPage.tsx                 // Topics listing
│   ├── TopicDetailPage.tsx            // Learning page
│   ├── SearchPage.tsx                 // Search interface
│   ├── ProgressPage.tsx               // Learning stats
│   └── ExplorerPage.tsx               // 3D viewer placeholder
│
├── hooks/
│   ├── queries/
│   │   ├── useSystems.ts              // GET /systems
│   │   ├── useTopics.ts               // GET /topics
│   │   ├── useStructures.ts           // GET /search/structures
│   │   ├── useSearch.ts               // GET /search
│   │   └── useProgress.ts             // GET /progress/*
│   │
│   ├── mutations/
│   │   └── useUpdateProgress.ts       // POST /progress/topics/:id
│   │
│   ├── useAuth.ts                     // Authentication (existing)
│   ├── useFilter.ts                   // Filter state management
│   └── usePagination.ts               // Pagination logic
│
├── store/
│   ├── authStore.ts                   // Auth state (existing)
│   ├── dataStore.ts                   // Content state
│   ├── uiStore.ts                     // UI state (sidebar, etc.)
│   └── searchStore.ts                 // Search filters
│
├── lib/
│   ├── api.ts                         // Axios client (existing)
│   ├── constants.ts                   // App constants, colors
│   ├── utils.ts                       // Utility functions
│   └── validators.ts                  // Form validators
│
├── types/
│   ├── index.ts                       // Basic types (existing)
│   ├── anatomy.ts                     // Anatomy types
│   ├── api.ts                         // API response types
│   └── store.ts                       // Store types
│
├── styles/
│   ├── theme.ts                       // Design tokens
│   ├── components.css                 // Component-specific styles
│   └── animations.css                 // Animation library
│
├── __tests__/
│   ├── components/                    // Component tests
│   ├── pages/                         // Page tests
│   ├── hooks/                         // Hook tests
│   └── integration/                   // Integration tests
│
├── App.tsx                            // Root routing (enhanced)
├── main.tsx                           // Entry point (existing)
└── index.css                          // Global styles (existing)
```

---

## IMPLEMENTATION TIMELINE

### Week 1: Foundation (5 days)

**Day 1:**
- Create all reusable components (Button, Card, Input, etc.)
- Set up design tokens
- Create Tailwind configuration enhancements

**Day 2:**
- Create layout components (Header, Sidebar, Footer)
- Create MainLayout, DashboardLayout, AuthLayout
- Implement responsive navigation

**Day 3:**
- Extend TypeScript types (Anatomy types, API responses)
- Create all React Query hooks for data fetching
- Set up data stores (Zustand)

**Day 4:**
- Create anatomy-specific components (Cards, Badges, Progress)
- Implement search and filter logic
- Create form components

**Day 5:**
- Polish and testing
- Fix any styling issues
- Performance optimization

---

### Week 2-3: Core Pages (10 days)

**Day 6-7: Systems Page**
- Display all 9 systems
- Filtering by difficulty
- System selection
- Responsive grid

**Day 8-9: Topics Page**
- Topic listing
- Filter + search
- Pagination
- Progress display

**Day 10-11: Topic Detail Page**
- Content display
- 3D viewer placeholder
- Progress tracking
- Related topics

**Day 12-13: Search Page**
- Multi-type search
- Result formatting
- Filters and pagination

**Day 14-15: Progress Dashboard**
- Stats display
- Progress visualization
- Activity tracking
- Achievements

---

### Week 4: Polish & Testing (5 days)

**Day 16-17:**
- End-to-end testing
- Cross-browser testing
- Mobile responsiveness verification

**Day 18-19:**
- Performance optimization
- Code splitting
- Bundle size reduction

**Day 20:**
- Final polish
- Documentation
- Deployment preparation

---

## DEPENDENCIES TO ADD

```json
{
  "devDependencies": {
    "vitest": "^2.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.0.0"
  }
}
```

**Deferred to Phase 2C:**
- `three`: 3D viewer
- `react-three-fiber`: React Three integration

---

## EXISTING CONCERNS & SOLUTIONS

### Concern 1: Integration with Backend

**Risk:** API endpoints not responding correctly

**Mitigation:**
- Backend already tested and verified (34 endpoints working)
- Mock data ready if needed
- Use React Query for caching and retry logic

---

### Concern 2: 3D Viewer Complexity

**Risk:** 3D viewer implementation too complex for Phase 2A

**Mitigation:**
- Deferring 3D to Phase 2C
- Placeholder ready for Phase 2A-B
- Separate implementation task

---

### Concern 3: Design Consistency

**Risk:** Inconsistent styling across components

**Mitigation:**
- Centralized design system (design tokens)
- Component library with variants
- Storybook for reference (optional)

---

## SUCCESS CRITERIA

### Phase 2A (Week 1) ✓

- [ ] All reusable components created
- [ ] All layouts working
- [ ] All hooks and stores working
- [ ] 100% TypeScript compilation
- [ ] Responsive design verified

### Phase 2B (Weeks 2-3) ✓

- [ ] All 5 core pages implemented
- [ ] API integration working
- [ ] Data caching working
- [ ] All filters and searches working
- [ ] Mobile responsive on all pages
- [ ] No console errors

### Phase 2C (Week 4+) ✓

- [ ] 3D viewer implemented
- [ ] All interactions working
- [ ] Performance optimized
- [ ] 100% test coverage (pages/hooks)
- [ ] Accessibility compliance (WCAG AA)
- [ ] Ready for production

---

## DELIVERABLES

### Code
- ✅ 7 new page components
- ✅ 20+ reusable UI components
- ✅ 5+ custom hooks
- ✅ 3 layout components
- ✅ 10+ TypeScript type definitions

### Documentation
- ✅ Component library documentation
- ✅ API integration guide
- ✅ Deployment guide
- ✅ Accessibility checklist

### Testing
- ✅ Component unit tests
- ✅ Page integration tests
- ✅ Hook tests
- ✅ Responsive design tests

---

## RISK ASSESSMENT

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Backend API changes | Low | High | Pin API version, versioning |
| Design scope creep | Medium | Medium | Clear design specs, review gates |
| 3D viewer complexity | High | High | Deferred to Phase 2C, placeholder |
| Performance issues | Low | Medium | Code splitting, React Query caching |
| Responsive design bugs | Medium | Low | Mobile-first approach, testing |

---

## APPROVAL CHECKLIST

- [ ] Architecture approved
- [ ] Design system approved
- [ ] Page designs approved
- [ ] Component library specs approved
- [ ] Timeline approved
- [ ] Ready to begin implementation

---

## NEXT STEPS

1. **Review this proposal**
2. **Approve architecture**
3. **Approve design system**
4. **Begin Phase 2A implementation**
5. **Weekly progress reviews**
6. **Launch Phase 2B**
7. **Phase 2C (3D viewer) planning**

---

**Status:** Ready for Approval

**Decision Needed:**
- [ ] Approve and proceed to Phase 2A
- [ ] Request modifications
- [ ] Request more details

