# Replit Setup Guide for SMB Social Media Growth Assistant

## 🚀 Quick Upload to Replit

### Method 1: Import from GitHub (Recommended)
1. **First upload to GitHub** using the browser method
2. Go to https://replit.com
3. Click **"Create Repl"**
4. Select **"Import from GitHub"**
5. Enter your repository URL: `https://github.com/YOUR_USERNAME/smb-social-assistant`
6. Click **"Import from GitHub"**

### Method 2: Direct Upload to Replit
1. Go to https://replit.com
2. Click **"Create Repl"**
3. Select **"Next.js"** template
4. Name your repl: `smb-social-assistant`
5. Click **"Create Repl"**
6. Delete default files
7. Upload your project files (drag & drop)

## 📁 Files to Upload to Replit

### ✅ Essential Files (Must Upload)
```
smb-social-assistant/
├── src/                    # All source code
├── prisma/                 # Database schema
├── public/                 # Static assets (if any)
├── package.json           # Dependencies
├── next.config.js         # Next.js config
├── tailwind.config.ts     # Tailwind config
├── tsconfig.json          # TypeScript config
├── postcss.config.js      # PostCSS config
├── .eslintrc.json         # ESLint config
├── README.md              # Documentation
└── *.md files             # All documentation
```

### ❌ Files to Exclude (Don't Upload)
```
❌ .env.local              # Sensitive data
❌ node_modules/           # Dependencies (auto-installed)
❌ .next/                  # Build output
❌ *.db                    # Database files
❌ .git/                   # Git history
```

## 🔧 Replit Configuration

### 1. Update package.json Scripts
Your current scripts are already Replit-compatible:
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  }
}
```

### 2. Create .replit Configuration
```toml
# .replit file (create this in root)
run = "npm run dev"
entrypoint = "src/app/page.tsx"

[nix]
channel = "stable-22_11"

[deployment]
run = ["sh", "-c", "npm run build && npm run start"]

[languages]

[languages.javascript]
pattern = "**/{*.js,*.jsx,*.ts,*.tsx,*.json}"

[languages.javascript.languageServer]
start = "typescript-language-server --stdio"
```

### 3. Environment Variables in Replit
1. Click **"Secrets"** tab in Replit
2. Add these environment variables:
```
DATABASE_URL=file:./dev.db
NEXTAUTH_SECRET=your-secret-key-here
NEXTAUTH_URL=https://your-repl-name.your-username.repl.co
```

## 🗄️ Database Setup for Replit

### Update Prisma Configuration
Your current setup already works with SQLite, which is perfect for Replit!

### Initialize Database in Replit
1. Open Replit Shell
2. Run these commands:
```bash
npx prisma generate
npx prisma db push
```

## 🎯 Step-by-Step Replit Upload

### Step 1: Prepare Your Files
1. Navigate to: `C:\Users\miteskum\Social Media Growth SMB\smb-social-assistant`
2. Create a ZIP file of essential files only (exclude node_modules, .next, .env.local)

### Step 2: Create Replit Project
1. Go to https://replit.com
2. Sign up/Login
3. Click **"Create Repl"**
4. Choose **"Next.js"** template
5. Name: `smb-social-assistant`
6. Click **"Create Repl"**

### Step 3: Upload Your Files
1. Delete default files in Replit
2. Drag and drop your project files
3. Wait for upload to complete

### Step 4: Install Dependencies
Replit will automatically detect package.json and install dependencies.
If not, run in Shell:
```bash
npm install
```

### Step 5: Setup Database
```bash
npx prisma generate
npx prisma db push
```

### Step 6: Run the Project
Click the **"Run"** button or use Shell:
```bash
npm run dev
```

## 🌐 Replit-Specific Adjustments

### 1. Update Next.js Config for Replit
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Replit-specific optimizations
  experimental: {
    outputFileTracingRoot: process.cwd(),
  },
  // Optimize for Replit's environment
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 300,
      }
    }
    return config
  },
  // Disable source maps for better performance
  productionBrowserSourceMaps: false,
}

module.exports = nextConfig
```

### 2. Add Replit-Specific Scripts
Add to package.json:
```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "replit": "npm run dev",
    "setup": "npx prisma generate && npx prisma db push"
  }
}
```

## 🔍 Testing Your Replit Deployment

### 1. Check Application Startup
- Replit should automatically run `npm run dev`
- Check console for any errors
- Verify the app loads at the provided URL

### 2. Test Key Features
1. **Dashboard**: Navigate to `/dashboard`
2. **Create Post**: Test `/dashboard/compose`
3. **Analytics**: Check `/dashboard/analytics`
4. **Database**: Verify Prisma connection works

### 3. Debug Common Issues
```bash
# If dependencies fail to install
npm install --force

# If database issues
npx prisma generate
npx prisma db push

# If TypeScript errors
npm run build
```

## 🎨 Replit Advantages

### ✅ Benefits
- **Instant deployment** - Live URL immediately
- **No local setup** required
- **Collaborative editing** - Share with others
- **Automatic HTTPS** - Secure by default
- **Built-in database** - SQLite works perfectly
- **Version control** - Built-in Git integration

### 🔧 Replit Features for Your Project
- **Live preview** - See changes instantly
- **Multiplayer** - Collaborate in real-time
- **Always-on** - Keep your app running 24/7 (with paid plan)
- **Custom domains** - Use your own domain
- **Environment secrets** - Secure environment variables

## 📋 Post-Upload Checklist

- [ ] All source files uploaded successfully
- [ ] Dependencies installed automatically
- [ ] Database schema applied
- [ ] Environment variables configured
- [ ] Application runs without errors
- [ ] All routes accessible
- [ ] Dashboard loads correctly
- [ ] Database operations work
- [ ] Styling displays properly

## 🚀 Sharing Your Replit

### Public Sharing
1. Click **"Share"** button in Replit
2. Copy the public URL
3. Share with anyone - no login required to view

### Embedding
```html
<iframe src="https://your-repl-name.your-username.repl.co" width="100%" height="600px"></iframe>
```

## 💡 Pro Tips for Replit

1. **Use the Shell** for running commands
2. **Enable Always-On** for production use
3. **Use Secrets** for environment variables
4. **Monitor Console** for debugging
5. **Use Version Control** for backups
6. **Optimize for performance** - Replit has resource limits

Your SMB Social Media Growth Assistant will be live and accessible to anyone with the Replit URL!
