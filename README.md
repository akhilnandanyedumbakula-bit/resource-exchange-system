# Neighborhood Resource Exchange - Full Stack Application

A modern full-stack web application for neighborhood resource sharing and exchange.

## 🚀 Features

- **User Authentication**: Secure registration and login with JWT tokens
- **Resource Listings**: Create, browse, and manage resource listings
- **User Profiles**: Complete user profiles with ratings and reviews
- **Direct Messaging**: Real-time messaging between neighbors
- **Review System**: Rate and review other users
- **Advanced Search**: Filter and search listings by category
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## 📁 Project Structure

```
Full Stack V Project/
├── backend/
│   ├── config/
│   │   └── database.js      # SQLite database configuration
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── routes/
│   │   ├── auth.js          # Authentication endpoints
│   │   ├── listings.js      # Listing CRUD endpoints
│   │   ├── users.js         # User profile endpoints
│   │   ├── messages.js      # Messaging endpoints
│   │   └── reviews.js       # Review endpoints
│   ├── server.js            # Express server setup
│   ├── package.json         # Backend dependencies
│   └── .env                 # Environment variables
└── frontend/
    ├── css/
    │   ├── login.css        # Login page styles
    │   ├── dashboard.css    # Dashboard styles
    │   └── style.css        # Shared styles
    ├── js/
    │   ├── api.js           # API communication service
    │   ├── auth.js          # Authentication logic
    │   └── dashboard.js     # Dashboard functionality
    ├── index.html           # Main dashboard page
    └── login.html           # Login/Register page
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd "Full Stack V Project\backend"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the backend server**
   ```bash
   npm start
   ```
   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Open frontend files**
   - Open `Full Stack V Project\frontend\login.html` in a web server
   - Use Live Server VS Code extension or any local web server

2. **For development, use a simple Python server**
   ```bash
   cd "Full Stack V Project\frontend"
   python -m http.server 8000
   ```
   Or with Node.js:
   ```bash
   npx http-server -p 8000
   ```

Access the application at `http://localhost:8000/login.html`

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify` - Verify token

### Listings
- `GET /api/listings` - Get all listings
- `GET /api/listings/:id` - Get single listing
- `POST /api/listings` - Create listing (authenticated)
- `PUT /api/listings/:id` - Update listing (authenticated)
- `DELETE /api/listings/:id` - Delete listing (authenticated)

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/profile` - Update profile (authenticated)
- `GET /api/users/search/:query` - Search users

### Messages
- `POST /api/messages` - Send message (authenticated)
- `GET /api/messages/conversation/:user_id` - Get conversation (authenticated)
- `GET /api/messages/inbox` - Get inbox (authenticated)

### Reviews
- `POST /api/reviews` - Create review (authenticated)
- `GET /api/reviews/user/:user_id` - Get reviews for user
- `GET /api/reviews/by/:user_id` - Get reviews by user

## 🗄️ Database Schema

### Users Table
- `id` (INT, PRIMARY KEY)
- `username` (TEXT, UNIQUE)
- `email` (TEXT, UNIQUE)
- `password` (TEXT, hashed)
- `full_name` (TEXT)
- `avatar_url` (TEXT)
- `bio` (TEXT)
- `rating` (REAL, DEFAULT 5.0)
- `total_ratings` (INT, DEFAULT 0)
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### Listings Table
- `id` (INT, PRIMARY KEY)
- `user_id` (INT, FOREIGN KEY)
- `title` (TEXT)
- `description` (TEXT)
- `category` (TEXT)
- `image_url` (TEXT)
- `status` (TEXT, DEFAULT 'available')
- `created_at` (DATETIME)
- `updated_at` (DATETIME)

### Messages Table
- `id` (INT, PRIMARY KEY)
- `sender_id` (INT, FOREIGN KEY)
- `receiver_id` (INT, FOREIGN KEY)
- `listing_id` (INT, FOREIGN KEY, OPTIONAL)
- `content` (TEXT)
- `read` (BOOLEAN, DEFAULT 0)
- `created_at` (DATETIME)

### Reviews Table
- `id` (INT, PRIMARY KEY)
- `reviewer_id` (INT, FOREIGN KEY)
- `reviewee_id` (INT, FOREIGN KEY)
- `listing_id` (INT, FOREIGN KEY, OPTIONAL)
- `rating` (INT, 1-5)
- `comment` (TEXT)
- `created_at` (DATETIME)

## 🔐 Authentication

The system uses JWT (JSON Web Tokens) for authentication:

1. User registers or logs in
2. Server returns JWT token
3. Token is stored in localStorage
4. All authenticated requests include token in `Authorization` header

Token expires after 7 days.

## 🎨 Technologies Used

### Backend
- **Express.js**: Web framework
- **SQLite3**: Database
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **express-validator**: Input validation
- **CORS**: Cross-origin requests
- **Helmet**: Security headers

### Frontend
- **HTML5**: Markup
- **CSS3**: Styling with custom properties
- **Vanilla JavaScript**: No frameworks
- **Lucide Icons**: Beautiful SVG icons
- **Fetch API**: HTTP requests

## 🚀 Deployment

For production deployment:

1. **Backend**
   - Change `JWT_SECRET` in `.env`
   - Set `NODE_ENV` to `production`
   - Use a production database
   - Deploy to services like Heroku, Railway, or DigitalOcean

2. **Frontend**
   - Build with a bundler (webpack, vite)
   - Use a CDN for asset delivery
   - Update `API_BASE_URL` to production server
   - Deploy to Vercel, Netlify, or similar

## 📝 License

MIT License

## 👨‍💻 Support

For issues or questions, please create an issue in the repository.

---

**Happy coding!** 🎉
