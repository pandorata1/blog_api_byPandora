const postService = require('../services/post.service');

exports.getPosts = async (req, res, next) => {
    try {
        const result = await postService.getPosts(req.query);
        res.status(200).json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

exports.getPost = async (req, res, next) => {
    try {
        const post = await postService.getPostById(req.params.id);
        res.status(200).json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
};

exports.createPost = async (req, res, next) => {
    try {
        // req.file is from multer
        const post = await postService.createPost(req.body, req.file, req.user.id);
        res.status(201).json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
};

exports.updatePost = async (req, res, next) => {
    try {
        const postData = {
            title: req.body.title,
            content: req.body.content,
            tags: req.body.tags
        };

        const post = await postService.updatePost(req.params.id, postData, req.user.id, req.user.role, req.file);
        res.status(200).json({ success: true, data: post });
    } catch (error) {
        next(error);
    }
};

exports.deletePost = async (req, res, next) => {
    try {
        await postService.deletePost(req.params.id, req.user.id, req.user.role);
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        next(error);
    }
};

exports.getMyPosts = async (req, res, next) => {
    try {
        const result = await postService.getMyPosts(req.user.id, req.query);
        res.status(200).json({ success: true, ...result });
    } catch (error) {
        next(error);
    }
};

exports.searchPosts = async (req, res, next) => {
    try {
        const posts = await postService.searchPosts(req.query);
        res.status(200).json({ success: true, count: posts.length, data: posts });
    } catch (error) {
        next(error);
    }
};
