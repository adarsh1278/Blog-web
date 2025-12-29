import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import Blog from '../Schema/Blog.js';
import User from '../Schema/User.js';
import Comment from '../Schema/Comment.js';
import Notification from '../Schema/Notification.js';
import { nanoid } from 'nanoid';


export const createBlog = asyncHandler(async (req, res) => {
    const authorId = req.user;
    let { title, des, banner, tags, content, draft, id } = req.body;

    // Validations
    if (!title || !title.length) {
        throw new ApiError(403, "You must provide a title");
    }

    if (!draft) {
        if (!des || des.length > 200) {
            throw new ApiError(403, "You must provide blog description under 200 characters");
        }
        if (!banner || !banner.length) {
            throw new ApiError(403, "You must provide blog banner to publish it");
        }
        if (!content || !content.blocks || !content.blocks.length) {
            throw new ApiError(403, "There must be some blog content to publish it");
        }
        if (!tags || !tags.length || tags.length > 10) {
            throw new ApiError(403, "Provide tags to publish the blog, maximum 10");
        }
    }

    // Lowercase tags
    tags = tags ? tags.map(tag => tag.toLowerCase()) : [];

    // If id is provided, update existing blog
    if (id) {
        const blog = await Blog.findOneAndUpdate(
            { blog_id: id, author: authorId },
            {
                title,
                des,
                banner,
                content,
                tags,
                draft: Boolean(draft)
            },
            { new: true }
        );

        if (!blog) {
            throw new ApiError(404, "Blog not found or you don't have permission to edit");
        }

        return res.status(200).json(
            new ApiResponse(200, { id: blog.blog_id }, "Blog updated successfully")
        );
    }

    // Generate unique blog_id for new blog
    const blog_id = title.replace(/[^a-zA-Z0-9]/g, ' ').replace(/\s+/g, "-").trim() + nanoid();

    // Create blog
    const blog = new Blog({
        title,
        des,
        banner,
        content,
        tags,
        author: authorId,
        blog_id,
        draft: Boolean(draft)
    });

    const savedBlog = await blog.save();

    const incrementVal = draft ? 0 : 1;

    await User.findOneAndUpdate(
        { _id: authorId },
        {
            $inc: { "account_info.total_posts": incrementVal },
            $push: { "blogs": savedBlog._id }
        }
    );

    return res.status(200).json(
        new ApiResponse(200, { id: savedBlog.blog_id }, "Blog created successfully")
    );
});

export const getBlogs = asyncHandler(async (req, res) => {
    const { page = 1, limit = 5, tag, search } = req.query;

    const query = { draft: false };

    if (tag) {
        query.tags = tag;
    }

    if (search) {
        query.title = { $regex: search, $options: 'i' };
    }

    const blogs = await Blog.find(query)
        .populate("author", "personal_info.profile_img personal_info.username personal_info.fullname -_id")
        .sort({ "publishedAt": -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .select("blog_id title des banner activity tags publishedAt -_id");

    return res.status(200).json(
        new ApiResponse(200, blogs, "Blogs fetched successfully")
    );
});


export const getBlogById = asyncHandler(async (req, res) => {
    const { blog_id } = req.params;
    const { mode } = req.query;

    const incrementVal = mode !== 'edit' ? 1 : 0;

    const blog = await Blog.findOneAndUpdate(
        { blog_id },
        { $inc: { "activity.total_reads": incrementVal } },
        { new: true }
    )
    .populate("author", "personal_info.profile_img personal_info.username personal_info.fullname _id");

    if (!blog) {
        throw new ApiError(404, "Blog not found");
    }

    if (incrementVal) {
        await User.findOneAndUpdate(
            { "personal_info.username": blog.author.personal_info.username },
            { $inc: { "account_info.total_reads": 1 } }
        );
    }

    return res.status(200).json(
        new ApiResponse(200, blog, "Blog fetched successfully")
    );
});


export const getTrendingBlogs = asyncHandler(async (req, res) => {
    const blogs = await Blog.find({ draft: false })
        .populate("author", "personal_info.profile_img personal_info.username personal_info.fullname -_id")
        .sort({ 
            "activity.total_reads": -1, 
            "activity.total_likes": -1, 
            "publishedAt": -1 
        })
        .limit(5)
        .select("blog_id title publishedAt activity -_id");

    return res.status(200).json(
        new ApiResponse(200, blogs, "Trending blogs fetched successfully")
    );
});


export const searchBlogsCount = asyncHandler(async (req, res) => {
    const { tag, search, author } = req.query;

    const query = { draft: false };

    if (tag) {
        query.tags = tag;
    }

    if (search) {
        query.title = { $regex: search, $options: 'i' };
    }

    if (author) {
        query.author = author;
    }

    const count = await Blog.countDocuments(query);

    return res.status(200).json(
        new ApiResponse(200, { totalDocs: count }, "Count fetched successfully")
    );
});


// Get all unique tags
export const getAllTags = asyncHandler(async (req, res) => {
    const tags = await Blog.aggregate([
        { $match: { draft: false } },
        { $unwind: "$tags" },
        { $group: { _id: "$tags", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 }
    ]);

    return res.status(200).json(
        new ApiResponse(200, tags.map(t => ({ tag: t._id, count: t.count })), "Tags fetched successfully")
    );
});


// Like a blog
export const likeBlog = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { _id, isLikedByUser } = req.body;

    const incrementVal = !isLikedByUser ? 1 : -1;

    const blog = await Blog.findOneAndUpdate(
        { _id },
        { $inc: { "activity.total_likes": incrementVal } },
        { new: true }
    );

    if (!blog) {
        throw new ApiError(404, "Blog not found");
    }

    if (!isLikedByUser) {
        // Create notification for like
        const notification = new Notification({
            type: "like",
            blog: _id,
            notification_for: blog.author,
            user: user_id
        });

        await notification.save();
    } else {
        // Remove like notification
        await Notification.findOneAndDelete({
            type: "like",
            blog: _id,
            user: user_id
        });
    }

    return res.status(200).json(
        new ApiResponse(200, { liked_by_user: !isLikedByUser }, "Like updated successfully")
    );
});


// Check if user liked a blog
export const isLikedByUser = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { _id } = req.body;

    const notification = await Notification.exists({
        type: "like",
        blog: _id,
        user: user_id
    });

    return res.status(200).json(
        new ApiResponse(200, { result: notification ? true : false }, "Like status fetched")
    );
});


// Add a comment
export const addComment = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { _id, comment, blog_author, replying_to, notification_id } = req.body;

    if (!comment || !comment.length) {
        throw new ApiError(403, "Write something to comment");
    }

    // Create comment
    let commentObj = {
        blog_id: _id,
        blog_author,
        comment,
        commented_by: user_id,
    };

    if (replying_to) {
        commentObj.parent = replying_to;
        commentObj.isReply = true;
    }

    const newComment = await new Comment(commentObj).save();

    // Update blog with new comment
    const { commentedAt, children } = newComment;

    await Blog.findOneAndUpdate(
        { _id },
        {
            $push: { "comments": newComment._id },
            $inc: {
                "activity.total_comments": 1,
                "activity.total_parent_comments": replying_to ? 0 : 1
            }
        }
    );

    // Create notification
    const notificationObj = {
        type: replying_to ? "reply" : "comment",
        blog: _id,
        notification_for: blog_author,
        user: user_id,
        comment: newComment._id
    };

    if (replying_to) {
        notificationObj.replied_on_comment = replying_to;

        // Add to parent comment's children
        await Comment.findOneAndUpdate(
            { _id: replying_to },
            { $push: { children: newComment._id } }
        );

        // Mark replied notification as read
        if (notification_id) {
            await Notification.findOneAndUpdate(
                { _id: notification_id },
                { reply: newComment._id }
            );
        }
    }

    await new Notification(notificationObj).save();

    // Populate comment author info
    const populatedComment = await Comment.findById(newComment._id)
        .populate("commented_by", "personal_info.username personal_info.fullname personal_info.profile_img");

    return res.status(200).json(
        new ApiResponse(200, {
            comment: populatedComment.comment,
            commentedAt,
            _id: populatedComment._id,
            user_id,
            children,
            commented_by: populatedComment.commented_by.personal_info
        }, "Comment added successfully")
    );
});


// Get comments for a blog
export const getComments = asyncHandler(async (req, res) => {
    const { blog_id, skip = 0 } = req.body;
    const maxLimit = 5;

    const comments = await Comment.find({ blog_id, isReply: { $ne: true } })
        .populate("commented_by", "personal_info.username personal_info.fullname personal_info.profile_img")
        .skip(parseInt(skip))
        .limit(maxLimit)
        .sort({ commentedAt: -1 });

    return res.status(200).json(
        new ApiResponse(200, comments, "Comments fetched successfully")
    );
});


// Get replies for a comment
export const getReplies = asyncHandler(async (req, res) => {
    const { _id, skip = 0 } = req.body;
    const maxLimit = 5;

    const replies = await Comment.findOne({ _id })
        .populate({
            path: "children",
            options: {
                limit: maxLimit,
                skip: parseInt(skip),
                sort: { commentedAt: -1 }
            },
            populate: {
                path: "commented_by",
                select: "personal_info.username personal_info.fullname personal_info.profile_img"
            }
        })
        .select("children");

    return res.status(200).json(
        new ApiResponse(200, replies.children || [], "Replies fetched successfully")
    );
});


// Delete a comment
export const deleteComment = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { _id } = req.body;

    const comment = await Comment.findOne({ _id });

    if (!comment) {
        throw new ApiError(404, "Comment not found");
    }

    // Check if user owns the comment or is blog author
    if (comment.commented_by.toString() !== user_id && comment.blog_author.toString() !== user_id) {
        throw new ApiError(403, "You cannot delete this comment");
    }

    // Delete comment and its children recursively
    const deleteCommentAndChildren = async (commentId) => {
        const comment = await Comment.findOne({ _id: commentId });
        if (!comment) return;

        // Delete all children first
        if (comment.children && comment.children.length) {
            for (const childId of comment.children) {
                await deleteCommentAndChildren(childId);
            }
        }

        // Delete notifications
        await Notification.deleteMany({ comment: commentId });

        // Update blog comment count
        await Blog.findOneAndUpdate(
            { _id: comment.blog_id },
            {
                $pull: { comments: commentId },
                $inc: {
                    "activity.total_comments": -1,
                    "activity.total_parent_comments": comment.isReply ? 0 : -1
                }
            }
        );

        // If this is a reply, remove from parent's children
        if (comment.parent) {
            await Comment.findOneAndUpdate(
                { _id: comment.parent },
                { $pull: { children: commentId } }
            );
        }

        // Delete the comment
        await Comment.findOneAndDelete({ _id: commentId });
    };

    await deleteCommentAndChildren(_id);

    return res.status(200).json(
        new ApiResponse(200, null, "Comment deleted successfully")
    );
});


// Search users
export const searchUsers = asyncHandler(async (req, res) => {
    const { query } = req.query;

    const users = await User.find({
        "personal_info.username": { $regex: query, $options: 'i' }
    })
    .limit(50)
    .select("personal_info.fullname personal_info.username personal_info.profile_img -_id");

    return res.status(200).json(
        new ApiResponse(200, users, "Users fetched successfully")
    );
});


// Get user profile
export const getUserProfile = asyncHandler(async (req, res) => {
    const { username } = req.params;

    const user = await User.findOne({ "personal_info.username": username })
        .select("-personal_info.password -google_auth -updatedAt -blogs");

    if (!user) {
        throw new ApiError(404, "User not found");
    }

    return res.status(200).json(
        new ApiResponse(200, user, "Profile fetched successfully")
    );
});

// Get user written blogs
export const getUserBlogs = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { page = 1, draft, query, deletedDocCount = 0 } = req.body;

    const maxLimit = 5;
    const skipDocs = (page - 1) * maxLimit;

    const findQuery = { author: user_id, draft };

    if (query) {
        findQuery.title = { $regex: query, $options: 'i' };
    }

    const blogs = await Blog.find(findQuery)
        .skip(skipDocs - deletedDocCount)
        .limit(maxLimit)
        .sort({ publishedAt: -1 })
        .select("title banner publishedAt blog_id activity des draft -_id");

    return res.status(200).json(
        new ApiResponse(200, blogs, "Blogs fetched successfully")
    );
});


// Get user written blogs count
export const getUserBlogsCount = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { draft, query } = req.body;

    const findQuery = { author: user_id, draft };

    if (query) {
        findQuery.title = { $regex: query, $options: 'i' };
    }

    const count = await Blog.countDocuments(findQuery);

    return res.status(200).json(
        new ApiResponse(200, { totalDocs: count }, "Count fetched successfully")
    );
});


// Delete blog
export const deleteBlog = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { blog_id } = req.body;

    const blog = await Blog.findOneAndDelete({ blog_id, author: user_id });

    if (!blog) {
        throw new ApiError(404, "Blog not found");
    }

    // Delete all notifications for this blog
    await Notification.deleteMany({ blog: blog._id });

    // Delete all comments for this blog
    await Comment.deleteMany({ blog_id: blog._id });

    // Update user's post count
    await User.findOneAndUpdate(
        { _id: user_id },
        {
            $inc: { "account_info.total_posts": -1 },
            $pull: { blogs: blog._id }
        }
    );

    return res.status(200).json(
        new ApiResponse(200, null, "Blog deleted successfully")
    );
});


// Get notifications
export const getNotifications = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { page = 1, filter, deletedDocCount = 0 } = req.body;

    const maxLimit = 10;
    const skipDocs = (page - 1) * maxLimit;

    const findQuery = { notification_for: user_id, user: { $ne: user_id } };

    if (filter && filter !== "all") {
        findQuery.type = filter;
    }

    const notifications = await Notification.find(findQuery)
        .skip(skipDocs - deletedDocCount)
        .limit(maxLimit)
        .populate("blog", "title blog_id")
        .populate("user", "personal_info.fullname personal_info.username personal_info.profile_img")
        .populate("comment", "comment")
        .populate("replied_on_comment", "comment")
        .populate("reply", "comment")
        .sort({ createdAt: -1 })
        .select("createdAt type seen reply");

    // Mark as seen
    await Notification.updateMany(findQuery, { seen: true });

    return res.status(200).json(
        new ApiResponse(200, { notifications }, "Notifications fetched successfully")
    );
});


// Get all notifications count
export const getNotificationsCount = asyncHandler(async (req, res) => {
    const user_id = req.user;
    const { filter } = req.body;

    const findQuery = { notification_for: user_id, user: { $ne: user_id } };

    if (filter && filter !== "all") {
        findQuery.type = filter;
    }

    const count = await Notification.countDocuments(findQuery);

    return res.status(200).json(
        new ApiResponse(200, { totalDocs: count }, "Count fetched successfully")
    );
});


// Check for new notifications
export const newNotification = asyncHandler(async (req, res) => {
    const user_id = req.user;

    const result = await Notification.exists({
        notification_for: user_id,
        seen: false,
        user: { $ne: user_id }
    });

    return res.status(200).json(
        new ApiResponse(200, { new_notification_available: result ? true : false }, "Checked successfully")
    );
});