# Onboarding Error Fix

## Problem Identified
The onboarding step was failing with "Failed to complete onboarding. Please try again." due to a **schema mismatch** between the Prisma database schema and the API expectations.

## Root Cause
The Business model in `prisma/schema.prisma` had different field names than what the onboarding API (`/api/business/route.ts`) was expecting:

**API Expected Fields:**
- `industry` 
- `socialGoals`
- `targetAudience` 
- `contentTypes`

**Original Schema Fields:**
- `category` (instead of industry)
- Missing `socialGoals`, `targetAudience`, `contentTypes`

## Solution Applied

### 1. Updated Prisma Schema
Fixed the Business model in `prisma/schema.prisma` to match API expectations:

```prisma
model Business {
  id               String             @id @default(cuid())
  name             String
  industry         String             // Business industry from onboarding
  description      String
  website          String?
  socialGoals      String             // JSON array of social media goals
  targetAudience   String             // Target audience description
  contentTypes     String             // JSON array of preferred content types
  userId           String?            // Optional for demo purposes
  user             User?              @relation(fields: [userId], references: [id], onDelete: Cascade)
  posts            Post[]
  schedules        Schedule[]
  analyticsSnapshots AnalyticsSnapshot[]
  adCampaigns      AdCampaign[]
  createdAt        DateTime           @default(now())
  updatedAt        DateTime           @updatedAt
}
```

### 2. Required Database Commands
To apply the schema changes, run these commands in the `smb-social-assistant` directory:

```bash
# Generate Prisma client with new schema
npx prisma generate

# Push schema changes to database
npx prisma db push
```

### 3. Verification
Created `test-onboarding.js` to verify the fix works correctly.

## How the Onboarding Flow Works

1. **Frontend Form** (`/onboard/page.tsx`):
   - Collects business information in 4 steps
   - Validates required fields at each step
   - Sends data to `/api/business` endpoint

2. **API Endpoint** (`/api/business/route.ts`):
   - Validates required fields: `name`, `industry`, `description`, `targetAudience`
   - Creates business record in database
   - Triggers webhook for business registration
   - Returns business ID for localStorage storage

3. **Database Storage**:
   - Stores business profile with all onboarding data
   - JSON stringifies arrays (`socialGoals`, `contentTypes`)
   - Generates unique business ID

## Testing the Fix

After applying the schema changes and running the database commands:

1. Start the development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/onboard` in your browser

3. Complete all 4 onboarding steps:
   - Step 1: Business name and industry
   - Step 2: Description and target audience  
   - Step 3: Social media goals
   - Step 4: Content preferences

4. Click "Complete Setup" - should now work without errors

## Additional Notes

- The `userId` field is now optional to support demo usage without authentication
- All JSON arrays are stored as strings and parsed when retrieved
- The webhook system logs business registration events
- Business ID is stored in localStorage for demo purposes

## Files Modified

1. `prisma/schema.prisma` - Updated Business model
2. `test-onboarding.js` - Created verification script
3. `ONBOARDING_FIX.md` - This documentation

The onboarding error should now be resolved with these changes.
