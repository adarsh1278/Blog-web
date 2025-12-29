import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import AnimationWrapper from "../common/page-animation";
import InPageNavigation from "../components/inpage-navigation.component";
import Loader from "../components/loader.component";
import BlogPostCard from "../components/blog-post.component";
import MinimalBlogPost from "../components/nobanner-blog-post.component";
import NoDataMessage from "../components/nodata.component";
import { filterPaginationData } from "../common/filter-pagination-data";
import LoadMoreDataBtn from "../components/load-more.component";

const HomePage = () => {
    const [blogs, setBlogs] = useState(null);
    const [trendingBlogs, setTrendingBlogs] = useState(null);
    const [tags, setTags] = useState([]);
    const [selectedTag, setSelectedTag] = useState(null);
    const [pageState, setPageState] = useState("home");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch tags
    const fetchTags = async () => {
        try {
            const { data } = await axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/api/all-tags");
            if (data.data) {
                setTags(data.data.slice(0, 10));
            }
        } catch (err) {
            console.log("Tags fetch error:", err);
        }
    };

    // Fetch latest blogs
    const fetchLatestBlogs = async ({ page = 1, tag = null }) => {
        setLoading(true);
        setError(null);

        try {
            const params = { page, limit: 5 };
            if (tag) params.tag = tag;

            const { data } = await axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/api/latest-blogs", { params });

            const formattedData = await filterPaginationData({
                state: blogs,
                data: data.data,
                page,
                countRoute: "/api/search-blogs-count",
                data_to_send: { tag }
            });

            setBlogs(formattedData);
        } catch (err) {
            setError("Failed to load blogs. Please try again.");
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch trending blogs
    const fetchTrendingBlogs = async () => {
        try {
            const { data } = await axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/api/trending-blogs");
            setTrendingBlogs(data.data);
        } catch (err) {
            console.log("Trending blogs error:", err);
        }
    };

    // Handle tag click
    const handleTagClick = (tag) => {
        setSelectedTag(tag === selectedTag ? null : tag);
        setBlogs(null);

        if (tag === selectedTag) {
            setPageState("home");
            fetchLatestBlogs({ page: 1 });
        } else {
            setPageState(tag);
            fetchLatestBlogs({ page: 1, tag });
        }
    };

    // Load more blogs
    const loadMoreBlogs = () => {
        if (blogs && blogs.page < blogs.totalPages) {
            fetchLatestBlogs({
                page: blogs.page + 1,
                tag: selectedTag
            });
        }
    };

    useEffect(() => {
        fetchTags();
        fetchLatestBlogs({ page: 1 });
        fetchTrendingBlogs();
    }, []);

    return (
        <AnimationWrapper>
            <section className="home-page">
                <div className="home-container">
                    {/* Main Content */}
                    <div className="home-main">
                        {/* Hero Section */}
                        <div className="home-hero-mini">
                            <h1 className="home-hero-title">
                                Discover <span className="gradient-text">Amazing Stories</span>
                            </h1>
                            <p className="home-hero-subtitle">
                                Explore trending articles, join the conversation, and share your thoughts with the world.
                            </p>
                        </div>

                        {/* Tags Filter */}
                        <div className="tags-filter-section">
                            <div className="tags-header">
                                <i className="fi fi-rr-tags"></i>
                                <span>Popular Topics</span>
                            </div>
                            <div className="tags-list">
                                {tags.length ? (
                                    tags.map((tagData, i) => (
                                        <button
                                            key={i}
                                            className={`tag-btn ${selectedTag === tagData.tag ? 'active' : ''}`}
                                            onClick={() => handleTagClick(tagData.tag)}
                                        >
                                            {tagData.tag}
                                            <span className="tag-count">{tagData.count}</span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="tags-skeleton">
                                        {[...Array(5)].map((_, i) => (
                                            <div key={i} className="tag-skeleton"></div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {selectedTag && (
                                <button className="clear-filter-btn" onClick={() => handleTagClick(selectedTag)}>
                                    <i className="fi fi-rr-cross-small"></i>
                                    Clear filter
                                </button>
                            )}
                        </div>

                        {/* Page Navigation */}
                        <InPageNavigation
                            routes={[pageState === "home" ? "Latest" : `#${pageState}`, "Trending"]}
                            defaultHidden={["Trending"]}
                        >
                            {/* Latest Blogs */}
                            <div className="blogs-container">
                                {loading && !blogs ? (
                                    <div className="loading-overlay">
                                        <Loader />
                                        <p className="loading-text">Loading blogs...</p>
                                    </div>
                                ) : error ? (
                                    <div className="error-container">
                                        <i className="fi fi-rr-exclamation"></i>
                                        <p>{error}</p>
                                        <button
                                            className="retry-btn"
                                            onClick={() => fetchLatestBlogs({ page: 1, tag: selectedTag })}
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                ) : blogs === null ? (
                                    <Loader />
                                ) : blogs.results.length ? (
                                    <>
                                        {blogs.results.map((blog, i) => (
                                            <AnimationWrapper
                                                transition={{ duration: 0.3, delay: i * 0.08 }}
                                                key={i}
                                            >
                                                <BlogPostCard
                                                    content={blog}
                                                    author={blog.author.personal_info}
                                                />
                                            </AnimationWrapper>
                                        ))}
                                        <LoadMoreDataBtn
                                            state={blogs}
                                            fetchDataFun={loadMoreBlogs}
                                        />
                                    </>
                                ) : (
                                    <NoDataMessage message="No blogs published yet" />
                                )}
                            </div>

                            {/* Trending Blogs (Mobile) */}
                            <div className="trending-blogs-mobile">
                                {trendingBlogs === null ? (
                                    <Loader />
                                ) : trendingBlogs.length ? (
                                    trendingBlogs.map((blog, i) => (
                                        <AnimationWrapper
                                            transition={{ duration: 0.3, delay: i * 0.1 }}
                                            key={i}
                                        >
                                            <MinimalBlogPost blog={blog} index={i} />
                                        </AnimationWrapper>
                                    ))
                                ) : (
                                    <NoDataMessage message="No trending blogs" />
                                )}
                            </div>
                        </InPageNavigation>
                    </div>

                    {/* Sidebar */}
                    <div className="home-sidebar">
                        {/* Trending Section */}
                        <div className="sidebar-section trending-section">
                            <div className="sidebar-header">
                                <div className="sidebar-icon trending">
                                    <i className="fi fi-rr-flame"></i>
                                </div>
                                <h3>Trending Now</h3>
                            </div>
                            <div className="trending-list">
                                {trendingBlogs === null ? (
                                    <div className="trending-skeleton">
                                        {[...Array(5)].map((_, i) => (
                                            <div key={i} className="trending-item-skeleton">
                                                <div className="skeleton-number"></div>
                                                <div className="skeleton-content">
                                                    <div className="skeleton-title"></div>
                                                    <div className="skeleton-meta"></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : trendingBlogs.length ? (
                                    trendingBlogs.map((blog, i) => (
                                        <AnimationWrapper
                                            transition={{ duration: 0.3, delay: i * 0.1 }}
                                            key={i}
                                        >
                                            <MinimalBlogPost blog={blog} index={i} />
                                        </AnimationWrapper>
                                    ))
                                ) : (
                                    <NoDataMessage message="No trending blogs" />
                                )}
                            </div>
                        </div>

                        {/* Quick Links */}
                        <div className="sidebar-section quick-links">
                            <div className="sidebar-header">
                                <div className="sidebar-icon">
                                    <i className="fi fi-rr-link-alt"></i>
                                </div>
                                <h3>Quick Links</h3>
                            </div>
                            <div className="quick-links-list">
                                <Link to="/editor" className="quick-link-item">
                                    <i className="fi fi-rr-edit"></i>
                                    Write a Story
                                </Link>
                                <Link to="/search" className="quick-link-item">
                                    <i className="fi fi-rr-search"></i>
                                    Explore Blogs
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </AnimationWrapper>
    );
};

export default HomePage;
