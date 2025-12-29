import express from 'express';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { 
    createBlog, 
    getBlogs, 
    getBlogById, 
    getTrendingBlogs,
    searchBlogsCount,
    getAllTags,
    likeBlog,
    isLikedByUser,
    addComment,
    getComments,
    getReplies,
    deleteComment,
    searchUsers,
    getUserProfile,
    getUserBlogs,
    getUserBlogsCount,
    deleteBlog,
    getNotifications,
    getNotificationsCount,
    newNotification
} from '../controllers/blogController.js';

const router = express.Router();

// Public routes
router.get('/latest-blogs', getBlogs);
router.get('/trending-blogs', getTrendingBlogs);
router.get('/search-blogs-count', searchBlogsCount);
router.get('/all-tags', getAllTags);
router.get('/blog/:blog_id', getBlogById);
router.get('/search-users', searchUsers);
router.get('/get-profile/:username', getUserProfile);
router.post('/get-blog-comments', getComments);
router.post('/get-replies', getReplies);

// Protected routes
router.post('/create-blog', verifyJWT, createBlog);
router.post('/like-blog', verifyJWT, likeBlog);
router.post('/isliked-by-user', verifyJWT, isLikedByUser);
router.post('/add-comment', verifyJWT, addComment);
router.post('/delete-comment', verifyJWT, deleteComment);
router.post('/user-written-blogs', verifyJWT, getUserBlogs);
router.post('/user-written-blogs-count', verifyJWT, getUserBlogsCount);
router.post('/delete-blog', verifyJWT, deleteBlog);
router.post('/notifications', verifyJWT, getNotifications);
router.post('/all-notifications-count', verifyJWT, getNotificationsCount);
router.post('/new-notification', verifyJWT, newNotification);

export default router;
