# Quick Start Guide

Get your Neighborhood Resource Exchange app running in minutes!

## 🚀 Start the Backend

```powershell
cd "Full Stack V Project\backend"
npm install
npm start
```

The backend will be available at: **http://localhost:5000**

## 🌐 Start the Frontend

Open a new terminal and run:

```powershell
cd "Full Stack V Project\frontend"
npx http-server -p 8000
```

Or use Python:
```powershell
cd "Full Stack V Project\frontend"
python -m http.server 8000
```

The frontend will be available at: **http://localhost:8000/login.html**

## 📝 Test Credentials

**Default test account** (create one on first run):
- Email: `test@example.com`
- Password: `password123`
- Username: `testuser`
- Full Name: `Test User`

## ✨ What You Can Do

### Browse & Create Listings
1. Navigate to "Browse Listings"
2. Create new listings with title, description, and category
3. Share resources from your neighborhood

### User Profiles
- View other users' listings and ratings
- Check reviews and ratings
- Update your profile with bio and avatar

### Messaging
- Send direct messages to other users
- View conversation history
- Communicate about listings

### Reviews & Ratings
- Rate and review users after exchange
- Build your neighborhood reputation
- See your rating on your profile

## 🔄 API Testing

Once the backend is running, test the API:

```powershell
# Health check
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "email":"user@example.com",
    "password":"password123",
    "username":"username",
    "full_name":"Full Name"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{
    "email":"user@example.com",
    "password":"password123"
  }'
```

## 🛠️ Troubleshooting

### Port Already in Use
If port 5000 is already in use:
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual PID)
taskkill /PID <PID> /F
```

### Module Not Found
```powershell
cd backend
npm install
```

### Database Issues
Delete the `backend/data/neighborhood.db` file to reset:
```powershell
Remove-Item "backend\data\neighborhood.db"
npm start  # Will recreate the database
```

### Frontend Can't Connect to Backend
- Make sure backend is running on `http://localhost:5000`
- Check `CORS_ORIGIN` in `.env` matches your frontend URL
- Verify your frontend is on `http://localhost:8000`

## 📚 Next Steps

1. **Customize categories**: Edit `frontend/js/dashboard.js` to add more categories
2. **Improve styling**: Enhance CSS files to match your brand
3. **Add more features**: Implement favorites, notifications, or advanced search
4. **Deploy**: Ready to go live? Check the README for deployment instructions

## 💡 Tips

- Use browser DevTools (F12) to see API calls and errors
- Check backend console for detailed error messages
- LocalStorage stores your token and user info automatically
- Clear browser cache if styles look wrong

---

Enjoy building your neighborhood exchange platform! 🌟
