# Environment Setup Guide

## Quick Fix for "JWT_SECRET is not configured" Error

### Step 1: Create `.env` file in the `backend` directory

Create a new file named `.env` in the `backend` folder with the following content:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eduverse
JWT_SECRET=eduverse_super_secret_jwt_key_2024_change_this_in_production
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_here
FRONTEND_URL=http://localhost:5173
```

### Step 2: Important Notes

1. **JWT_SECRET**: This is a secret key used to sign JWT tokens. 
   - For development, you can use any long random string
   - For production, use a strong, random secret key
   - Example: `JWT_SECRET=my_super_secret_key_12345_abcdefghijklmnop`

2. **MONGODB_URI**: 
   - For local MongoDB: `mongodb://localhost:27017/eduverse`
   - For MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/eduverse`

3. **STRIPE_KEYS**: 
   - Only needed if you're using payment features
   - Get them from: https://dashboard.stripe.com/apikeys
   - For testing, you can leave them as placeholders

### Step 3: Restart the Backend Server

After creating the `.env` file:

1. Stop the backend server (Ctrl+C)
2. Start it again:
   ```bash
   cd backend
   npm run dev
   ```

### Step 4: Verify

You should see:
- ✅ `MongoDB Connected`
- ✅ `Server running on port 5000`
- ❌ No more "JWT_SECRET is not configured" errors

## File Location

Make sure the `.env` file is in the correct location:

```
Eduverse/
├── backend/
│   ├── .env          ← CREATE THIS FILE HERE
│   ├── server.js
│   ├── package.json
│   └── ...
├── frontend/
└── ...
```

## Windows Users

If you're having trouble creating a `.env` file on Windows:

1. Open Notepad
2. Paste the environment variables
3. Save as: `.env` (with quotes around the filename)
4. Or save as `env.txt` and rename it to `.env`

## Alternative: Use Command Line

```bash
# Navigate to backend directory
cd backend

# Create .env file (Windows PowerShell)
@"
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eduverse
JWT_SECRET=eduverse_super_secret_jwt_key_2024_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
"@ | Out-File -FilePath .env -Encoding utf8

# Create .env file (Linux/Mac)
cat > .env << EOF
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eduverse
JWT_SECRET=eduverse_super_secret_jwt_key_2024_change_this_in_production
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
EOF
```

## Troubleshooting

### Still getting the error?

1. **Check file location**: Make sure `.env` is in `backend/` folder, not root
2. **Check file name**: Must be exactly `.env` (not `.env.txt` or `env`)
3. **Restart server**: Always restart after creating/modifying `.env`
4. **Check syntax**: No spaces around `=` sign
5. **No quotes needed**: Don't wrap values in quotes unless they contain spaces

### Example of correct format:

```env
JWT_SECRET=my_secret_key_123
```

### Wrong format:

```env
JWT_SECRET = "my_secret_key_123"  ❌ (has spaces and quotes)
JWT_SECRET="my_secret_key_123"    ❌ (has quotes)
```

