# Quick Start Guide - Eduverse Platform

## 🚀 Fast Deployment (5 Minutes)

### Prerequisites
- GitHub account
- MongoDB Atlas account (free)
- Vercel account (free)
- Render account (free)

---

## Step 1: MongoDB Atlas (2 minutes)

1. Go to https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Create database user
4. Whitelist IP: `0.0.0.0/0` (allow all)
5. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/eduverse`

---

## Step 2: Deploy Backend to Render (2 minutes)

1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect GitHub repository
4. Settings:
   - **Name**: `eduverse-backend`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
5. Add Environment Variables:
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=mongodb+srv://... (from Step 1)
   JWT_SECRET=your_random_secret_key_here
   JWT_EXPIRE=7d
   FRONTEND_URL=https://your-frontend.vercel.app (update after Step 3)
   ```
6. Click "Create Web Service"
7. **Copy your backend URL**: `https://eduverse-backend.onrender.com`

---

## Step 3: Deploy Frontend to Vercel (1 minute)

1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import GitHub repository
4. Settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
5. Add Environment Variable:
   ```
   VITE_API_URL=https://eduverse-backend.onrender.com (from Step 2)
   ```
6. Click "Deploy"
7. **Copy your frontend URL**: `https://your-project.vercel.app`

---

## Step 4: Update Backend CORS (30 seconds)

1. Go back to Render dashboard
2. Update environment variable:
   ```
   FRONTEND_URL=https://your-project.vercel.app (from Step 3)
   ```
3. Service will auto-redeploy

---

## ✅ Done!

Your app is live at: `https://your-project.vercel.app`

### Test It:
1. Register a new user
2. Create a course (as instructor)
3. Browse courses
4. Enroll in a course

---

## 🎓 For Faculty Presentation

### Before Presentation:
1. Wake up Render service (visit backend URL)
2. Test all features
3. Create sample data:
   - Register as instructor
   - Create 2-3 courses with images
   - Register as student
   - Enroll in courses

### During Presentation:
1. Show homepage
2. Demonstrate course browsing
3. Show instructor dashboard
4. Create a course with image
5. Show student enrollment
6. Display certificate

---

## ⚠️ Important Notes

- **Render free tier**: Spins down after 15 min inactivity
- **First request**: May take 30 seconds after spin-down
- **Images**: Will be lost on server restart (acceptable for demo)
- **Cart**: In-memory (lost on restart, acceptable for demo)

---

## 🆘 Troubleshooting

**Backend not responding?**
- Check Render logs
- Wake up service (visit URL)

**Frontend can't connect?**
- Check `VITE_API_URL` in Vercel
- Verify backend URL is correct

**Images not loading?**
- Check backend is running
- Verify image paths

**MongoDB connection fails?**
- Check connection string
- Verify IP whitelist includes `0.0.0.0/0`

---

## 📚 Full Documentation

- **Deployment Guide**: See `DEPLOYMENT.md`
- **Checklist**: See `DEPLOYMENT_CHECKLIST.md`
- **Troubleshooting**: See `TROUBLESHOOTING.md`

---

**Good luck with your presentation! 🎉**

