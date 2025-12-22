import express from 'express';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { 
    createBlog, 
    getBlogs, 
    getBlogById, 
    getTrendingBlogs,
    searchBlogsCount 
} from '../controllers/blogController.js';

const router = express.Router();

// Public routes
router.get('/latest-blogs', getBlogs);
router.get('/trending-blogs', getTrendingBlogs);
router.get('/search-blogs-count', searchBlogsCount);
router.get('/blog/:blog_id', getBlogById);

// Protected routes
router.post('/create-blog', verifyJWT, createBlog);

export default router;
