# 🔗 Setup Your Own GitHub Repository

## ✅ Status
The old Git repository has been removed.

---

## 📋 Quick Setup Steps

### Step 1: Create Repository on GitHub (if you don't have one)

1. Go to **https://github.com/new**
2. Repository name: (your choice, e.g., `kina-resort`)
3. Description: (optional)
4. Choose **Public** or **Private**
5. **⚠️ DO NOT** check "Initialize with README" 
6. Click **"Create repository"**

### Step 2: Initialize & Connect

Run these commands in PowerShell (replace with your repo URL):

```powershell
# Initialize git
git init

# Add your repository
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# Set your git identity (if not set)
git config user.name "Your Name"
git config user.email "your.email@example.com"

# Stage all files
git add .

# Create initial commit
git commit -m "Initial commit: Unified Kina Resort system"

# Push to your repository
git branch -M main
git push -u origin main
```

---

## 🔐 If You Get Authentication Errors

### Use Personal Access Token:
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token with `repo` permission
3. Copy the token
4. When `git push` asks for password, paste the **token** (not your GitHub password)

### Or Use GitHub CLI:
```powershell
# Install GitHub CLI (if needed)
winget install --id GitHub.cli

# Login
gh auth login

# Then push normally
git push -u origin main
```

---

## 📝 Complete Command Block

**Copy and paste this entire block, replacing YOUR_USERNAME and YOUR_REPO_NAME:**

```powershell
git init
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git add .
git commit -m "Initial commit: Unified Kina Resort system"
git branch -M main
git push -u origin main
```

---

**Ready to connect! Just replace YOUR_USERNAME and YOUR_REPO_NAME with your actual GitHub details.**

