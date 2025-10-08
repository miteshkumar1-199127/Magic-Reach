# Complete Server Restart Steps

## The Issue
After making schema changes, you need to:
1. Regenerate the Prisma client
2. Push schema changes to database  
3. Restart the development server

## Step-by-Step Solution

### Step 1: Stop Current Server
If the development server is running, stop it by pressing `Ctrl+C` in the terminal.

### Step 2: Generate Prisma Client
Run this command and accept when prompted:
```bash
npx prisma generate
```
When it asks "Ok to proceed? (y)", type `y` and press Enter.

### Step 3: Push Database Changes
```bash
npx prisma db push
```

### Step 4: Restart Development Server
```bash
npm run dev
```

### Step 5: Test Onboarding
1. Open browser to `http://localhost:3000/onboard`
2. Complete all 4 steps of onboarding
3. The error should now be resolved

## Alternative: Use npm Scripts
If the npx commands have issues, try using the npm scripts:
```bash
npm run db:generate
npm run db:push
npm run dev
```

## What Changed
The schema now correctly matches what the onboarding API expects:
- ✅ `industry` field (was `category`)
- ✅ `socialGoals` field (was missing)
- ✅ `targetAudience` field (was missing) 
- ✅ `contentTypes` field (was missing)

## Verification
After restart, the onboarding should work without the "Failed to complete onboarding" error.
