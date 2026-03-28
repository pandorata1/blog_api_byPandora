const express = require('express');
const {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    getMyPosts,
    searchPosts
} = require('../controllers/post.controller');

const { protect } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

const router = express.Router();

// Public routes
router.get('/', getPosts);
router.get('/search', searchPosts);

// Protected routes
router.get('/my-posts', protect, getMyPosts);
router.post('/', protect, upload.single('image'), createPost);
router.put('/:id', protect, upload.single('image'), updatePost);
router.delete('/:id', protect, deletePost);

// :id must be last to avoid swallowing other routes
router.get('/:id', getPost);

module.exports = router;
