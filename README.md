# 食堂通 - Campus Cafeteria Stall Recommendation System

## Project Overview
A full-stack web application for campus dining recommendations. Students can discover nearby food stalls, filter by preferences, view photo galleries, read/write reviews, and get navigation guidance. Stall owners can manage photos and reply to reviews.

## Project Structure

```
.
├── backend/
│   ├── config/           # App configuration (constants, passport, s3)
│   ├── db/
│   │   ├── index.ts      # Database connection (Drizzle ORM + postgres.js)
│   │   ├── schema.ts     # All table definitions + Zod schemas + types
│   │   └── migrations/   # SQL migration files
│   │       ├── 0_init_add_user_model.sql
│   │       └── 1_add_canteen_stall_review_tables.sql
│   ├── middleware/
│   │   ├── auth.ts       # JWT authentication middleware (authenticateJWT)
│   │   └── errorHandler.ts
│   ├── repositories/
│   │   ├── users.ts      # User data access
│   │   ├── stalls.ts     # Stalls, photos, dishes, reviews, preferences
│   │   └── upload.ts     # File upload handling
│   ├── routes/
│   │   ├── auth.ts       # POST /api/auth/signup, /login, GET /me
│   │   ├── stalls.ts     # All stall/review/preference endpoints
│   │   └── upload.ts     # File upload routes
│   ├── services/         # AI and email services
│   └── server.ts         # Express entry point
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── ui/       # shadcn/ui components (DO NOT MODIFY)
│       │   └── custom/
│       │       ├── Login.tsx          # Login page
│       │       ├── Signup.tsx         # Signup page
│       │       ├── StallList.tsx      # Homepage with filters + stall cards
│       │       ├── StallDetail.tsx    # Stall detail with photos/reviews/nav
│       │       ├── PreferenceSettings.tsx  # User preference form
│       │       ├── MapNavigation.tsx  # Floor map + walking directions
│       │       ├── MyReviews.tsx      # User's review history
│       │       └── OwnerDashboard.tsx # Owner photo/review management
│       ├── contexts/
│       │   └── AuthContext.tsx        # JWT auth state management
│       ├── lib/
│       │   └── api.ts                 # All API client functions
│       ├── pages/
│       │   └── Index.tsx              # Main app shell + navigation
│       ├── types/
│       │   └── index.ts               # All TypeScript types
│       ├── config/constants.ts        # API_BASE_URL
│       ├── App.tsx                    # HashRouter + AuthProvider + routes
│       └── index.css                  # Tailwind v4 theme (Campus Fresh)
```

## Tech Stack

### Backend
- **Framework**: Express.js + TypeScript
- **Database ORM**: Drizzle ORM with postgres.js driver
- **Authentication**: Passport.js JWT strategy + bcrypt
- **Validation**: Zod schemas auto-generated from Drizzle tables

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS V4 (Campus Fresh theme - pink/rose primary)
- **UI Components**: shadcn/ui
- **Routing**: React Router DOM (HashRouter)
- **Fonts**: Poppins (headings), Inter (body), JetBrains Mono (prices)

## Key Features
1. **Location-based stall discovery** - Sorted by distance with canteen/floor info
2. **Multi-dimensional filtering** - Spice level, price, cuisine, staff windows
3. **Photo gallery** - Multi-photo stall pages with owner upload + user upload
4. **Review system** - Star ratings, tags, owner replies, like/pin reviews
5. **Preference settings** - Spice, dietary restrictions, budget, cuisine preferences
6. **Map navigation** - Floor plan with stall markers + walking directions
7. **Staff section** - Peak hour trends, staff-only windows, seat capacity
8. **Owner dashboard** - Photo approval, review management, reply system
9. **Authentication** - JWT-based login/signup with role support (student/staff/owner)

## Database Tables
- `Users` - Auth + role (student/staff/owner/admin)
- `Canteens` - Campus dining halls
- `Stalls` - Food stalls with pricing, spice level, features
- `StallPhotos` - Photos with approval workflow
- `SignatureDishes` - Recommended dishes with vote counts
- `Reviews` - Star ratings, content, tags, owner replies
- `UserPreferences` - Per-user dietary/budget preferences
- `Uploads` - S3 file upload tracking

## API Routes
- `GET /api/stalls/canteens` - List all canteens
- `GET /api/stalls` - List stalls with filters (canteenId, cuisine, spiceLevel, maxPrice, search, sortBy)
- `GET /api/stalls/:id` - Stall detail
- `GET /api/stalls/:id/photos` - Approved photos
- `POST /api/stalls/:id/photos` - Upload photo (auth required)
- `GET /api/stalls/:id/dishes` - Signature dishes
- `POST /api/stalls/dishes/:id/recommend` - Recommend dish (auth)
- `GET /api/stalls/:id/reviews` - Reviews with sort
- `POST /api/stalls/:id/reviews` - Create review (auth)
- `POST /api/stalls/reviews/:id/like` - Like review (auth)
- `POST /api/stalls/reviews/:id/reply` - Owner reply (auth)
- `PATCH /api/stalls/reviews/:id/pin` - Pin review (auth)
- `GET /api/stalls/user/my-reviews` - Current user reviews (auth)
- `GET /api/stalls/user/preferences` - Get preferences (auth)
- `PUT /api/stalls/user/preferences` - Save preferences (auth)

## Code Generation Guidelines
- All new entities: add to `backend/db/schema.ts` + migration SQL + repository + route
- Repository methods accept `z.infer<typeof insertXSchema>` types, use `as InsertX` in `.values()`
- Frontend API calls go in `frontend/src/lib/api.ts`
- All types in `frontend/src/types/index.ts`
- Navigation state managed in `frontend/src/pages/Index.tsx` via `currentView` state
- Use `authenticateJWT` middleware for protected routes
