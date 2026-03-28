require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const routes = require('./routes');
const errorHandler = require('./middlewares/error.middleware');

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
    standardHeaders: 'draft-7', // draft-6: `RateLimit-*` headers; draft-7: combined `RateLimit` header
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
});
// Apply the rate limiting middleware to all requests.
app.use('/api', limiter);

// Set static folder
app.use(express.static(path.join(__dirname, '../public')));

// Welcome route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to Blog API',
        version: '1.0.0',
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login'
            },
            posts: {
                getAll: 'GET /api/posts?page=1&limit=10',
                getOne: 'GET /api/posts/:id',
                search: 'GET /api/posts/search?q=keyword&tag=Node.js',
                myPosts: 'GET /api/posts/my-posts (Auth required)',
                create: 'POST /api/posts (Auth required)',
                update: 'PUT /api/posts/:id (Auth required)',
                delete: 'DELETE /api/posts/:id (Auth required)'
            }
        }
    });
});

// Mount routers
app.use('/api', routes);

// Custom error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

module.exports = app;
