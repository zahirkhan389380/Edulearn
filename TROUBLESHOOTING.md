# Troubleshooting Guide - Login Issues

## Common Login Problems and Solutions

### 1. "Login failed" or Network Error

**Check if backend is running:**
```bash
cd backend
npm run dev
```
You should see: `Server running on port 5000` and `MongoDB Connected`

**Check if frontend is running:**
```bash
cd frontend
npm run dev
```
You should see: `Local: http://localhost:5173`

### 2. "Invalid credentials" Error

**Possible causes:**
- User doesn't exist in database
- Wrong email or password
- Password was not hashed correctly during registration

**Solution:**
- Make sure you've registered a user first
- Check MongoDB to verify user exists:
  ```bash
  # Connect to MongoDB and check users collection
  ```
- Try registering a new user

### 3. "JWT_SECRET is not configured" Error

**Solution:**
Create a `.env` file in the `backend` directory:
```env
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random
JWT_EXPIRE=7d
MONGODB_URI=mongodb://localhost:27017/eduverse
PORT=5000
```

### 4. MongoDB Connection Error

**Check MongoDB:**
- Make sure MongoDB is installed and running
- For local MongoDB: `mongod` should be running
- For MongoDB Atlas: Check your connection string

**Test connection:**
```bash
# In backend directory, check if MongoDB connects
node -e "require('mongoose').connect('mongodb://localhost:27017/eduverse').then(() => console.log('Connected')).catch(e => console.error(e))"
```

### 5. CORS Error

**Check backend CORS configuration:**
The backend should have:
```javascript
app.use(cors());
```

**Check frontend proxy:**
In `frontend/vite.config.js`, make sure proxy is configured:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:5000',
    changeOrigin: true
  }
}
```

### 6. Password Field Not Available

**This happens if:**
- User model password field has `select: false` (which is correct)
- But login route doesn't use `.select('+password')`

**Solution:**
The login route should use:
```javascript
const user = await User.findOne({ email }).select('+password');
```

### 7. Console Errors

**Check browser console (F12):**
- Look for network errors
- Check if API calls are reaching the backend
- Verify response format

**Check backend console:**
- Look for error messages
- Check MongoDB connection status
- Verify environment variables are loaded

### 8. Testing Login Manually

**Test the API directly:**
```bash
# Register a user first
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","password":"test123","role":"student"}'

# Then login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

### 9. Environment Variables Not Loading

**Make sure:**
- `.env` file is in `backend` directory (not root)
- File is named exactly `.env` (not `.env.txt`)
- Restart the backend server after changing `.env`

### 10. Still Having Issues?

**Enable detailed logging:**
In `backend/routes/auth.js`, add console logs:
```javascript
console.log('Login attempt:', { email });
console.log('User found:', !!user);
console.log('Password match:', isMatch);
```

**Check the response:**
In browser DevTools > Network tab:
- Find the `/api/auth/login` request
- Check the response status and body
- Look for error messages

## Quick Checklist

- [ ] Backend server is running on port 5000
- [ ] Frontend server is running on port 5173
- [ ] MongoDB is running and connected
- [ ] `.env` file exists in `backend` directory
- [ ] `JWT_SECRET` is set in `.env`
- [ ] `MONGODB_URI` is correct in `.env`
- [ ] User exists in database (try registering first)
- [ ] No CORS errors in browser console
- [ ] No network errors in browser console

