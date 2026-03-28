const Post = require('../models/Post');
const { postValidation } = require('../utils/validation');
const fs = require('fs');
const path = require('path');

exports.getPosts = async (query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const posts = await Post.find()
        .populate({ path: 'author', select: 'username email role' })
        .sort('-createdAt')
        .skip(startIndex)
        .limit(limit);

    const total = await Post.countDocuments();

    return {
        posts,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit) // Added pages properly
        }
    };
};

exports.getPostById = async (id) => {
    const post = await Post.findById(id).populate({
        path: 'author',
        select: 'username email role'
    });
    
    if (!post) {
        const err = new Error(`Post not found with id of ${id}`);
        err.statusCode = 404;
        throw err;
    }
    
    return post;
};

exports.createPost = async (postData, file, authorId) => {
    // Validation
    const { error } = postValidation(postData);
    if (error) {
        const err = new Error('Validation Error');
        err.isJoi = true;
        err.details = error.details;
        throw err;
    }

    // Process tags uniformly whether it's an array or string
    let tags = [];
    if (postData.tags) {
        if (Array.isArray(postData.tags)) {
            tags = postData.tags;
        } else {
            tags = postData.tags.split(',').map(tag => tag.trim()).filter(t => t);
        }
    }

    let imageUrl = 'no-photo.jpg';
    if (file) {
        imageUrl = `/uploads/${file.filename}`;
    }

    const post = await Post.create({
        ...postData,
        tags,
        author: authorId,
        imageUrl
    });

    return post;
};

exports.updatePost = async (id, postData, userId, userRole, file) => {
    // Validation
    const { error } = postValidation({ title: postData.title, content: postData.content, tags: postData.tags });
    if (error) {
        const err = new Error('Validation Error');
        err.isJoi = true;
        err.details = error.details;
        throw err;
    }

    let post = await Post.findById(id);

    if (!post) {
        const err = new Error(`Post not found with id of ${id}`);
        err.statusCode = 404;
        throw err;
    }

    // Authorization
    if (post.author.toString() !== userId && userRole !== 'admin') {
        const err = new Error(`User is not authorized to update this post`);
        err.statusCode = 403;
        throw err;
    }

    let tags = post.tags;
    if (postData.tags !== undefined) {
        if (Array.isArray(postData.tags)) {
            tags = postData.tags;
        } else {
            tags = postData.tags.split(',').map(tag => tag.trim()).filter(t => t);
        }
    }

    let imageUrl = post.imageUrl;
    if (file) {
        imageUrl = `/uploads/${file.filename}`;
    }

    post = await Post.findByIdAndUpdate(
        id, 
        { ...postData, tags, imageUrl },
        { new: true, runValidators: true }
    );

    return post;
};

exports.deletePost = async (id, userId, userRole) => {
    const post = await Post.findById(id);

    if (!post) {
        const err = new Error(`Post not found with id of ${id}`);
        err.statusCode = 404;
        throw err;
    }

    // Authorization
    if (post.author.toString() !== userId && userRole !== 'admin') {
        const err = new Error(`User is not authorized to delete this post`);
        err.statusCode = 403;
        throw err;
    }

    // Delete image if not default
    if (post.imageUrl !== 'no-photo.jpg' && post.imageUrl.startsWith('/uploads/')) {
        const uploadDir = path.join(__dirname, '../../public');
        const imgPath = path.join(uploadDir, post.imageUrl);
        if (fs.existsSync(imgPath)) {
            fs.unlinkSync(imgPath);
        }
    }

    await post.deleteOne();
    return true;
};

exports.getMyPosts = async (userId, query) => {
    const page = parseInt(query.page, 10) || 1;
    const limit = parseInt(query.limit, 10) || 10;
    const startIndex = (page - 1) * limit;

    const posts = await Post.find({ author: userId })
        .populate({ path: 'author', select: 'username email role' })
        .sort('-createdAt')
        .skip(startIndex)
        .limit(limit);

    const total = await Post.countDocuments({ author: userId });

    return {
        posts,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit)
        }
    };
};

exports.searchPosts = async (query) => {
    const { q, tag } = query;
    let searchQuery = {};

    if (q) {
        searchQuery.$text = { $search: q };
    }

    if (tag) {
        searchQuery.tags = { $in: [tag] }; // If searching for specific tag
    }
    
    // Sort by text match score if q is present, else normal sort
    let sortObj = '-createdAt';
    let projection = {};
    if (q) {
        projection = { score: { $meta: 'textScore' } };
        sortObj = { score: { $meta: 'textScore' } };
    }

    const posts = await Post.find(searchQuery, projection)
        .populate({ path: 'author', select: 'username email role' })
        .sort(sortObj);

    return posts;
};
