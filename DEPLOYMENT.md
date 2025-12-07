# Deployment Guide - Eduverse Platform

## Overview
This guide covers deploying the Eduverse platform to production:
- **Frontend**: Vercel
- **Backend**: Render
- **Database**: MongoDB Atlas

---

## Prerequisites

1. **MongoDB Atlas Account** (Free tier available)
   - Create cluster at https://www.mongodb.com/cloud/atlas
   - Get connection string

2. **Vercel Account** (Free tier available)
   - Sign up at https://vercel.com

3. **Render Account** (Free tier available)
   - Sign up at https://render.com

4. **Stripe Account** (Optional, for payments)
   - Sign up at https://stripe.com

---

## Step 1: MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster
2. Create a database user
3. Whitelist IP addresses (add `0.0.0.0/0` for Render)
4. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/eduverse
   ```

---

## Step 2: Backend Deployment (Render)

### 2.1 Prepare Backend

1. **Update package.json** (already done):
   ```json
   {
     "scripts": {
       "start": "node server.js"
     }
   }
   ```

2. **Create render.yaml** (already created)

### 2.2 Deploy to Render

1. Go to https://dashboard.render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: `eduverse-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Root Directory**: `backend`

5. **Add Environment Variables**:
   ```
   NODE_ENV=production
   PORT=10000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eduverse
   JWT_SECRET=your_very_secure_random_secret_key_here
   JWT_EXPIRE=7d
   FRONTEND_URL=https://your-frontend.vercel.app
   STRIPE_SECRET_KEY=sk_live_... (if using payments)
   STRIPE_WEBHOOK_SECRET=whsec_... (if using payments)
   ```

6. Click "Create Web Service"
7. Wait for deployment (5-10 minutes)
8. **Copy your backend URL**: `https://eduverse-backend.onrender.com`

### 2.3 Important Notes for Render

- **Free tier spins down after 15 minutes of inactivity**
- First request after spin-down takes ~30 seconds
- Consider upgrading for production use
- **Static files (uploads)**: Render doesn't persist files on free tier
  - **Solution**: Use cloud storage (AWS S3, Cloudinary) for production
  - For demo: Files will be lost on restart

---

## Step 3: Frontend Deployment (Vercel)

### 3.1 Prepare Frontend

1. **Create `.env.production`** in `frontend/` directory:
   ```env
   VITE_API_URL=https://your-backend-url.onrender.com
   ```

2. **Update vercel.json** with your backend URL

### 3.2 Deploy to Vercel

1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Configure:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

5. **Add Environment Variables**:
   ```
   VITE_API_URL=https://your-backend-url.onrender.com
   ```

6. Click "Deploy"
7. Wait for deployment (2-3 minutes)
8. **Copy your frontend URL**: `https://your-project.vercel.app`

### 3.3 Update Backend CORS

1. Go back to Render dashboard
2. Update environment variable:
   ```
   FRONTEND_URL=https://your-project.vercel.app
   ```
3. Redeploy backend

---

## Step 4: Post-Deployment Checklist

### 4.1 Test All Features

- [ ] User registration
- [ ] User login
- [ ] Course browsing
- [ ] Course creation (instructor)
- [ ] Image upload
- [ ] Add to wishlist
- [ ] Add to cart
- [ ] Checkout (if using payments)
- [ ] Course enrollment
- [ ] Video playback
- [ ] Progress tracking
- [ ] Certificate generation
- [ ] Reviews and ratings

### 4.2 Common Issues

**Issue**: Images not loading
- **Solution**: Update image URLs to use backend URL
- Already fixed in code

**Issue**: CORS errors
- **Solution**: Update `FRONTEND_URL` in backend env vars

**Issue**: API calls failing
- **Solution**: Check `VITE_API_URL` in frontend env vars

**Issue**: MongoDB connection fails
- **Solution**: 
  - Check connection string
  - Whitelist Render IP: `0.0.0.0/0`
  - Check database user credentials

---

## Step 5: Image Storage (Production)

### Current Setup (Development)
- Images stored in `backend/uploads/`
- **Problem**: Render free tier doesn't persist files

### Recommended Solutions

#### Option 1: Cloudinary (Recommended for Demo)
1. Sign up at https://cloudinary.com
2. Get API keys
3. Install: `npm install cloudinary`
4. Update upload route to use Cloudinary

#### Option 2: AWS S3
1. Create S3 bucket
2. Install: `npm install aws-sdk`
3. Update upload route

#### Option 3: Keep Current (For Demo Only)
- Works for demo but files lost on restart
- Acceptable for faculty presentation

---

## Step 6: Environment Variables Summary

### Backend (Render)
```
NODE_ENV=production
PORT=10000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=...
JWT_EXPIRE=7d
FRONTEND_URL=https://your-frontend.vercel.app
STRIPE_SECRET_KEY=... (optional)
STRIPE_WEBHOOK_SECRET=... (optional)
```

### Frontend (Vercel)
```
VITE_API_URL=https://your-backend.onrender.com
```

---

## Step 7: Testing Before Presentation

### Pre-Presentation Checklist

1. **Test All User Flows**:
   - [ ] Register as student
   - [ ] Register as instructor
   - [ ] Login/logout
   - [ ] Create course with image
   - [ ] Browse courses
   - [ ] Add to wishlist
   - [ ] Add to cart
   - [ ] Enroll in course
   - [ ] Watch video
   - [ ] Complete course
   - [ ] Generate certificate
   - [ ] Write review

2. **Test on Different Devices**:
   - [ ] Desktop browser
   - [ ] Mobile browser
   - [ ] Tablet

3. **Performance Check**:
   - [ ] Page load times
   - [ ] Image loading
   - [ ] API response times

4. **Error Handling**:
   - [ ] Invalid login
   - [ ] Network errors
   - [ ] Missing data

---

## Quick Reference

### Backend URL
```
https://your-backend.onrender.com
```

### Frontend URL
```
https://your-project.vercel.app
```

### API Endpoints
```
https://your-backend.onrender.com/api/health
https://your-backend.onrender.com/api/courses
https://your-backend.onrender.com/api/auth/login
```

---

## Troubleshooting

### Backend not responding
- Check Render dashboard for errors
- Check logs in Render dashboard
- Verify environment variables

### Frontend can't connect to backend
- Check `VITE_API_URL` in Vercel
- Check CORS settings in backend
- Verify backend URL is correct

### Images not loading
- Check backend URL in image paths
- Verify uploads directory exists
- Check file permissions

### MongoDB connection fails
- Verify connection string
- Check IP whitelist
- Verify database user exists

---

## Support

For issues during deployment:
1. Check Render logs
2. Check Vercel logs
3. Check browser console
4. Verify all environment variables

Good luck with your presentation! 🚀

