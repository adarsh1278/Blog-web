import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import Blog from '../Schema/Blog.js';
import User from '../Schema/User.js';
import { nanoid } from 'nanoid';


export const createBlog = asyncHandler(async (req, res) => {
    const authorId = req.user;
    let { title, des, banner, tags, content, draft } = req.body;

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

    // Generate unique blog_id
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
        .limit(limit)
        .select("blog_id title des banner activity tags publishedAt -_id");

    return res.status(200).json(
        new ApiResponse(200, blogs, "Blogs fetched successfully")
    );
});


export const getBlogById = asyncHandler(async (req, res) => {
    const { blog_id } = req.params;

    const blog = await Blog.findOneAndUpdate(
        { blog_id },
        { $inc: { "activity.total_reads": 1 } },
        { new: true }
    )
    .populate("author", "personal_info.profile_img personal_info.username personal_info.fullname -_id");

    if (!blog) {
        throw new ApiError(404, "Blog not found");
    }

    await User.findOneAndUpdate(
        { "personal_info.username": blog.author.personal_info.username },
        { $inc: { "account_info.total_reads": 1 } }
    );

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
        .select("blog_id title publishedAt -_id");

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
