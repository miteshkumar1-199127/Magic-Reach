# Git Setup and Push Guide

## Step 1: Install Git

### Option A: Download Git for Windows
1. Go to https://git-scm.com/download/win
2. Download the latest version for Windows
3. Run the installer with default settings
4. Restart your terminal/command prompt

### Option B: Install via Winget (if available)
```powershell
winget install --id Git.Git -e --source winget
```

### Option C: Install via Chocolatey (if available)
```powershell
choco install git
```

## Step 2: Configure Git (First Time Setup)

After installing Git, configure your identity:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## Step 3: Initialize Git Repository

Navigate to your project folder and initialize Git:

```bash
cd "/c/Users/miteskum/Social Media Growth SMB/smb-social-assistant"
git init
```

## Step 4: Add Files to Git

Add all files to the staging area:

```bash
git add .
```

## Step 5: Create Initial Commit

```bash
git commit -m "Initial commit: SMB Social Media Growth Assistant

Features:
- Background scheduler for automated post publishing
- Mock analytics with realistic performance data
- Post promotion with ad campaign creation
- Complete dashboard with 4 widgets
- All API endpoints and database schema
- Comprehensive testing suite"
```

## Step 6: Create GitHub Repository

### Option A: Via GitHub Website
1. Go to https://github.com
2. Sign in to your account
3. Click "New repository" (green button)
4. Repository name: `smb-social-assistant`
5. Description: `SMB Social Media Growth Assistant - Complete social media management platform with scheduling, analytics, and promotion features`
6. Choose Public or Private
7. **DO NOT** initialize with README (we already have files)
8. Click "Create repository"

### Option B: Via GitHub CLI (if installed)
```bash
gh repo create smb-social-assistant --public --description "SMB Social Media Growth Assistant"
```

## Step 7: Connect Local Repository to GitHub

After creating the GitHub repository, connect your local repo:

```bash
git remote add origin https://github.com/YOUR_USERNAME/smb-social-assistant.git
git branch -M main
```

## Step 8: Push to GitHub

```bash
git push -u origin main
```

## Step 9: Verify Upload

1. Go to your GitHub repository URL
2. Verify all files are uploaded
3. Check that the README.md displays properly

## Important Files to Review Before Pushing

### Environment Variables (.env.local)
Your `.env.local` file contains sensitive information. Make sure `.gitignore` excludes it:

```gitignore
# Environment variables
.env.local
.env.development.local
.env.test.local
.env.production.local
```

### Database Files
The SQLite database file should also be ignored:

```gitignore
# Database
*.db
*.sqlite
prisma/dev.db
```

## Complete Command Sequence (After Git Installation)

```bash
# Navigate to project
cd "smb-social-assistant"

# Configure Git (first time only)
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"

# Initialize repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: SMB Social Media Growth Assistant"

# Add remote origin (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/smb-social-assistant.git

# Set main branch and push
git branch -M main
git push -u origin main
```

## Future Updates

After making changes to your code:

```bash
# Add changed files
git add .

# Commit with descriptive message
git commit -m "Add new feature: describe what you added"

# Push to GitHub
git push
```

## Troubleshooting

### Authentication Issues
If you get authentication errors:

1. **Personal Access Token** (Recommended):
   - Go to GitHub Settings > Developer settings > Personal access tokens
   - Generate new token with repo permissions
   - Use token as password when prompted

2. **SSH Keys** (Alternative):
   - Generate SSH key: `ssh-keygen -t ed25519 -C "your.email@example.com"`
   - Add to GitHub: Settings > SSH and GPG keys
   - Use SSH URL: `git@github.com:YOUR_USERNAME/smb-social-assistant.git`

### Large Files
If you have large files, consider using Git LFS:

```bash
git lfs install
git lfs track "*.db"
git add .gitattributes
```

## Repository Structure

Your repository will contain:

```
smb-social-assistant/
├── src/                    # Source code
├── prisma/                 # Database schema
├── public/                 # Static assets
├── docs/                   # Documentation
├── tests/                  # Test files
├── package.json           # Dependencies
├── README.md              # Project documentation
├── .gitignore             # Git ignore rules
└── various config files   # Next.js, TypeScript, etc.
```

## Next Steps After Pushing

1. **Add Repository Description** on GitHub
2. **Add Topics/Tags** for discoverability
3. **Create Issues** for future enhancements
4. **Set up GitHub Actions** for CI/CD (optional)
5. **Add Contributors** if working with a team

Your SMB Social Media Growth Assistant will be safely stored and version-controlled on GitHub!
