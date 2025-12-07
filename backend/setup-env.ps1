# PowerShell script to create .env file for backend

$envContent = @"
PORT=5000
MONGODB_URI=mongodb://localhost:27017/eduverse
JWT_SECRET=eduverse_super_secret_jwt_key_2024_change_this_in_production
JWT_EXPIRE=7d
STRIPE_SECRET_KEY=your_stripe_secret_key_here
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret_here
FRONTEND_URL=http://localhost:5173
"@

$envContent | Out-File -FilePath ".env" -Encoding utf8 -NoNewline

Write-Host "✅ .env file created successfully!" -ForegroundColor Green
Write-Host "📝 Location: $PWD\.env" -ForegroundColor Cyan
Write-Host ""
Write-Host "⚠️  Remember to:" -ForegroundColor Yellow
Write-Host "   1. Change JWT_SECRET to a secure random string for production" -ForegroundColor Yellow
Write-Host "   2. Update MONGODB_URI if using MongoDB Atlas" -ForegroundColor Yellow
Write-Host "   3. Add your Stripe keys if using payments" -ForegroundColor Yellow
Write-Host ""
Write-Host "🔄 Now restart your backend server!" -ForegroundColor Green

