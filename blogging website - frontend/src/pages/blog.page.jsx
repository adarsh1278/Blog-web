import { createContext, useContext, useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AnimationWrapper from "../common/page-animation";
import Loader from "../components/loader.component";
import { getFullDay, getRelativeTime } from "../common/date";
import BlogInteraction from "../components/blog-interaction.component";
import BlogContent from "../components/blog-content.component";
import CommentsContainer, { fetchComments } from "../components/comments.component";
import { UserContext } from "../App";

export const blogStructure = {
    title: '',
    des: '',
    content: [],
    author: { personal_info: {}, _id: '' },
    banner: '',
    publishedAt: '',
    blog_id: '',
    _id: '',
    activity: { total_likes: 0, total_comments: 0, total_reads: 0, total_parent_comments: 0 },
    tags: [],
    comments: { results: [] }
};

export const BlogContext = createContext({});

const BlogPage = () => {
    const { blog_id } = useParams();
    const navigate = useNavigate();
    const [blog, setBlog] = useState(blogStructure);
    const [similarBlogs, setSimilarBlogs] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isLikedByUser, setIsLikedByUser] = useState(false);
    const [commentsWrapper, setCommentsWrapper] = useState(false);
    const [totalParentCommentsLoaded, setTotalParentCommentsLoaded] = useState(0);

    const { userAuth: { access_token } } = useContext(UserContext);

    const { title, content, banner, des, author: { personal_info: { fullname, username: author_username, profile_img } }, publishedAt, tags, activity } = blog;

    const fetchBlog = async () => {
        setLoading(true);
        setError(null);

        try {
            const { data } = await axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/api/blog/" + blog_id);
            const blogData = data.data || data;

            // Initialize comments structure
            blogData.comments = { results: [] };

            // Fetch comments for this blog
            try {
                const commentsData = await fetchComments({
                    blog_id: blogData._id,
                    setParentCommentCountFun: setTotalParentCommentsLoaded
                });
                blogData.comments = commentsData;
            } catch (err) {
                console.log("Comments fetch error:", err);
            }

            // Fetch similar blogs based on first tag
            if (blogData.tags && blogData.tags.length) {
                try {
                    const { data: similarData } = await axios.get(
                        import.meta.env.VITE_SERVER_DOMAIN + "/api/latest-blogs",
                        { params: { tag: blogData.tags[0], limit: 5 } }
                    );
                    const filteredBlogs = (similarData.data || []).filter(b => b.blog_id !== blog_id);
                    setSimilarBlogs(filteredBlogs.slice(0, 4));
                } catch (err) {
                    console.log("Similar blogs fetch error:", err);
                }
            }

            setBlog(blogData);
        } catch (err) {
            console.log(err);
            setError("Failed to load blog. It may have been deleted or doesn't exist.");
        } finally {
            setLoading(false);
        }
    };

    const checkIfLiked = async () => {
        if (access_token && blog._id) {
            try {
                const { data } = await axios.post(
                    import.meta.env.VITE_SERVER_DOMAIN + "/api/isliked-by-user",
                    { _id: blog._id },
                    { headers: { 'Authorization': `Bearer ${access_token}` } }
                );
                setIsLikedByUser(Boolean(data.data?.result));
            } catch (err) {
                console.log("Like check error:", err);
            }
        }
    };

    useEffect(() => {
        resetStates();
        fetchBlog();
    }, [blog_id]);

    useEffect(() => {
        if (blog._id) {
            checkIfLiked();
        }
    }, [blog._id, access_token]);

    const resetStates = () => {
        setBlog(blogStructure);
        setSimilarBlogs(null);
        setLoading(true);
        setError(null);
        setIsLikedByUser(false);
        setCommentsWrapper(false);
        setTotalParentCommentsLoaded(0);
    };

    if (loading) {
        return (
            <AnimationWrapper>
                <div className="blog-page-loading">
                    <Loader />
                    <p className="loading-text">Loading blog...</p>
                </div>
            </AnimationWrapper>
        );
    }

    if (error) {
        return (
            <AnimationWrapper>
                <div className="blog-page-error">
                    <i className="fi fi-rr-exclamation"></i>
                    <h2>Oops! Something went wrong</h2>
                    <p>{error}</p>
                    <button className="retry-btn" onClick={() => navigate('/')}>
                        Go Home
                    </button>
                </div>
            </AnimationWrapper>
        );
    }

    return (
        <AnimationWrapper>
            <BlogContext.Provider value={{
                blog, setBlog,
                isLikedByUser, setIsLikedByUser,
                commentsWrapper, setCommentsWrapper,
                totalParentCommentsLoaded, setTotalParentCommentsLoaded
            }}>
                {/* Comments Sidebar */}
                <CommentsContainer />

                <div className="blog-page">
                    {/* Banner */}
                    {banner && (
                        <div className="blog-banner">
                            <img src={banner} alt={title} />
                            <div className="blog-banner-overlay"></div>
                        </div>
                    )}

                    <div className="blog-content-container">
                        {/* Main Content */}
                        <article className="blog-article">
                            {/* Back Button */}
                            <button className="blog-back-btn" onClick={() => navigate(-1)}>
                                <i className="fi fi-rr-arrow-left"></i>
                                <span>Back</span>
                            </button>

                            {/* Title */}
                            <h1 className="blog-page-title">{title}</h1>

                            {/* Description */}
                            {des && <p className="blog-page-description">{des}</p>}

                            {/* Author Info & Meta */}
                            <div className="blog-meta-section">
                                <Link to={`/user/${author_username}`} className="blog-author-link">
                                    <img src={profile_img} alt={fullname} className="blog-author-avatar" />
                                    <div className="blog-author-details">
                                        <span className="blog-author-name">{fullname}</span>
                                        <span className="blog-author-username">@{author_username}</span>
                                    </div>
                                </Link>
                                <div className="blog-meta-info">
                                    <span className="blog-date">
                                        <i className="fi fi-rr-calendar"></i>
                                        {getFullDay(publishedAt)}
                                    </span>
                                    <span className="blog-read-time">
                                        <i className="fi fi-rr-clock"></i>
                                        {getRelativeTime(publishedAt)}
                                    </span>
                                </div>
                            </div>

                            {/* Stats Bar */}
                            <div className="blog-stats-bar">
                                <span className="blog-stat">
                                    <i className="fi fi-rr-eye"></i>
                                    {activity.total_reads} reads
                                </span>
                                <span className="blog-stat">
                                    <i className="fi fi-rr-heart"></i>
                                    {activity.total_likes} likes
                                </span>
                                <span className="blog-stat">
                                    <i className="fi fi-rr-comment-dots"></i>
                                    {activity.total_comments} comments
                                </span>
                            </div>

                            {/* Blog Content */}
                            <div className="blog-page-content">
                                {content[0]?.blocks?.map((block, i) => (
                                    <div key={i} className="blog-content-block">
                                        <BlogContent block={block} />
                                    </div>
                                ))}
                            </div>

                            {/* Tags */}
                            {tags && tags.length > 0 && (
                                <div className="blog-tags-section">
                                    <h3 className="blog-tags-title">
                                        <i className="fi fi-rr-tags"></i>
                                        Topics
                                    </h3>
                                    <div className="blog-tags-list">
                                        {tags.map((tag, i) => (
                                            <Link key={i} to={`/search/${tag}`} className="blog-tag-link">
                                                #{tag}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Interaction Bar - Fixed at bottom */}
                            <BlogInteraction />
                        </article>

                        {/* Sidebar */}
                        <aside className="blog-sidebar">
                            {/* Author Card */}
                            <div className="sidebar-card author-card">
                                <Link to={`/user/${author_username}`} className="author-card-link">
                                    <img src={profile_img} alt={fullname} className="author-card-avatar" />
                                    <h4 className="author-card-name">{fullname}</h4>
                                    <span className="author-card-username">@{author_username}</span>
                                </Link>
                            </div>

                            {/* Similar Blogs */}
                            {similarBlogs && similarBlogs.length > 0 && (
                                <div className="sidebar-card similar-blogs-card">
                                    <h3 className="sidebar-card-title">
                                        <i className="fi fi-rr-document"></i>
                                        More like this
                                    </h3>
                                    <div className="similar-blogs-list">
                                        {similarBlogs.map((similarBlog, i) => (
                                            <Link
                                                key={i}
                                                to={`/blog/${similarBlog.blog_id}`}
                                                className="similar-blog-item"
                                            >
                                                <div className="similar-blog-content">
                                                    <h4 className="similar-blog-title">{similarBlog.title}</h4>
                                                    <span className="similar-blog-author">
                                                        by {similarBlog.author.personal_info.fullname}
                                                    </span>
                                                </div>
                                                {similarBlog.banner && (
                                                    <img
                                                        src={similarBlog.banner}
                                                        alt={similarBlog.title}
                                                        className="similar-blog-thumb"
                                                    />
                                                )}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </aside>
                    </div>
                </div>
            </BlogContext.Provider>
        </AnimationWrapper>
    );
};

export default BlogPage;
