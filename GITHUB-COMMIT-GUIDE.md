# 🚀 GitHub Commit Guide

## ✅ Step 1: Set Git User (if not set)

```powershell
git config user.name "Your Name"
git config user.email "your.email@example.com"
```

## ✅ Step 2: Create Initial Commit

```powershell
git commit -m "Initial commit: Unified Kina Resort system"
```

## ✅ Step 3: Create GitHub Repository

1. Go to **https://github.com**
2. Click **"New repository"** (+ icon)
3. Repository name: `kina-resort-unified` (or your choice)
4. Description: "Unified resort management system"
5. Choose **Public** or **Private**
6. **DO NOT** initialize with README (we already have one)
7. Click **"Create repository"**

## ✅ Step 4: Connect and Push

After creating the repository, GitHub will show you commands. Use these:

```powershell
# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/kina-resort-unified.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

## 🔐 Authentication

You may need to:
- Use **Personal Access Token** instead of password
- Or use **GitHub CLI**: `gh auth login`

---

## ✅ Quick Command Summary

```powershell
# 1. Set user (one-time)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# 2. Commit
git commit -m "Initial commit: Unified Kina Resort system"

# 3. Connect to GitHub (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/kina-resort-unified.git
git branch -M main
git push -u origin main
```

---

**Note**: The `.env` file is excluded via `.gitignore` for security.

