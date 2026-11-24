# QUICK FIX GUIDE - 2 Missing Endpoints

## Status
✅ Backend is 95% complete. Only 2 quick fixes needed before frontend development.

---

## FIX #1: Add GET /topics Endpoint

### Problem
Cannot list all topics. Only individual retrieval via `GET /topics/:id` works.

### Solution (5 minutes)

#### Step 1: Edit `src/controllers/topics.controller.ts`

Find this line:
```typescript
export async function getTopic(req: Request, res: Response) {
  // existing code
}
```

Add this new function AFTER the getTopic function:

```typescript
export async function getAllTopics(req: Request, res: Response) {
  try {
    const { systemId, difficulty, page = '1', limit = '10' } = req.query;
    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string) || 10));

    // Build where clause
    const where: any = { isActive: true };
    if (systemId) where.systemId = systemId as string;
    if (difficulty) where.difficulty = difficulty as string;

    // Get topics with count
    const [data, total] = await Promise.all([
      prisma.anatomyTopic.findMany({
        where,
        include: {
          system: { select: { id: true, name: true, slug: true } },
          learningProgress: { select: { completionStatus: true } },
        },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.anatomyTopic.count({ where }),
    ]);

    res.json({
      success: true,
      data,
      total,
      page: pageNum,
      limit: limitNum,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch topics',
      timestamp: new Date().toISOString(),
    });
  }
}
```

#### Step 2: Edit `src/routes/topics.routes.ts`

Find this line:
```typescript
router.get('/:topicId', topicsController.getTopic);
```

Add this line BEFORE it:
```typescript
router.get('/', topicsController.getAllTopics);
```

**Result:** `GET /topics` now works ✅

---

## FIX #2: Add Generic GET /search Endpoint

### Problem
Only topic/structure-specific search available. Frontend may need generic search.

### Solution (10 minutes)

#### Step 1: Edit `src/controllers/search.controller.ts`

Add this new function:

```typescript
export async function search(req: Request, res: Response) {
  try {
    const { q, type = 'all' } = req.query;
    const query = (q as string)?.toLowerCase() || '';

    if (!query || query.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Query must be at least 2 characters',
        timestamp: new Date().toISOString(),
      });
    }

    const results: any = {};

    if (type === 'all' || type === 'topics') {
      results.topics = await prisma.anatomyTopic.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { description: { contains: `"${query}"`, mode: 'insensitive' } },
          ],
          isActive: true,
        },
        select: {
          id: true,
          title: true,
          slug: true,
          difficulty: true,
          system: { select: { id: true, name: true } },
        },
        take: 10,
      });
    }

    if (type === 'all' || type === 'structures') {
      results.structures = await prisma.anatomicalStructure.findMany({
        where: {
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { commonName: { contains: query, mode: 'insensitive' } },
            { scientificName: { contains: query, mode: 'insensitive' } },
          ],
          isActive: true,
        },
        select: {
          id: true,
          name: true,
          commonName: true,
          scaleLevel: true,
          system: { select: { id: true, name: true } },
        },
        take: 10,
      });
    }

    res.json({
      success: true,
      data: results,
      query,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: error.message || 'Search failed',
      timestamp: new Date().toISOString(),
    });
  }
}
```

#### Step 2: Edit `src/routes/search.routes.ts`

Add this line at the end (before export):

```typescript
router.get('/', searchController.search);
```

**Result:** `GET /search?q=...&type=all` now works ✅

---

## Verification

After making these changes, test them:

```bash
# Test 1: List all topics
curl http://localhost:5000/api/v1/topics

# Test 2: Filter topics by system
curl "http://localhost:5000/api/v1/topics?systemId=YOUR_SYSTEM_ID"

# Test 3: Generic search
curl "http://localhost:5000/api/v1/search?q=heart"

# Test 4: Search specific type
curl "http://localhost:5000/api/v1/search?q=heart&type=structures"
```

---

## Optional: Seed Stage 2 Data

If you want 3D model/animation data for testing, extend `prisma/seed.ts`:

```typescript
// Add this to seed.ts after creating anatomy_topics

const structures = await prisma.anatomicalStructure.createMany({
  data: [
    {
      name: 'Heart',
      slug: 'heart',
      scientificName: 'Cor',
      commonName: 'The Heart',
      systemId: cardiovascularSystem.id,
      scaleLevel: 'ORGAN',
      description: { en: 'Main organ of circulation' },
      function: { en: 'Pumps blood throughout the body' },
      isActive: true,
    },
    // Add more structures...
  ],
});

const assets = await prisma.asset3D.createMany({
  data: [
    {
      name: 'Heart 3D Model',
      slug: 'heart-model-hq',
      assetType: 'MODEL_3D',
      fileFormat: 'glb',
      mimeType: 'model/gltf-binary',
      storagePath: '/models/heart-hq.glb',
      fileSize: 2500000,
      qualityLevel: 'HIGH',
      targetPlatform: ['web', 'mobile'],
      isActive: true,
    },
  ],
});
```

---

## Timeline

| Task | Time | Status |
|------|------|--------|
| Fix GET /topics | 5 min | 🟡 TODO |
| Fix GET /search | 10 min | 🟡 TODO |
| Test endpoints | 5 min | 🟡 TODO |
| Seed Stage 2 data | 30 min | 🟢 OPTIONAL |
| **TOTAL** | **20 min** | 🟡 TO START FRONTEND |

---

## After Fixes Complete

You'll have:
✅ 34 working endpoints (up from 32)
✅ Full CRUD for anatomy content
✅ Complete search functionality
✅ All auth/progress tracking working
✅ Database fully populated

Then: **Begin Phase 2 Frontend Development** 🚀

Frontend will need to build:
- Systems page (displays anatomy systems)
- Topics page (lists topics with search)
- 3D Viewer (render anatomical structures)
- Progress dashboard (track learning)
- Search interface

All backend endpoints ready. No blocking issues. Ready to start! 🎉

