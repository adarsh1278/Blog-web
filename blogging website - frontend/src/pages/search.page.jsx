import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import AnimationWrapper from "../common/page-animation";
import Loader from "../components/loader.component";
import NoDataMessage from "../components/nodata.component";
import BlogPostCard from "../components/blog-post.component";
import UserCard from "../components/usercard.component";
import LoadMoreDataBtn from "../components/load-more.component";
import { filterPaginationData } from "../common/filter-pagination-data";
import InPageNavigation from "../components/inpage-navigation.component";

const SearchPage = () => {
    const { query } = useParams();
    const navigate = useNavigate();
    const [blogs, setBlogs] = useState(null);
    const [users, setUsers] = useState(null);
    const [loading, setLoading] = useState(false);
    const [searchInput, setSearchInput] = useState(query || "");

    const searchBlogs = async ({ page = 1, create_new_arr = false }) => {
        if (!query) return;
        setLoading(true);
        try {
            const { data } = await axios.get(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/latest-blogs",
                { params: { search: query, page, limit: 5 } }
            );

            let formattedData = await filterPaginationData({
                state: blogs,
                data: data.data,
                page,
                countRoute: "/api/search-blogs-count",
                data_to_send: { search: query },
                create_new_arr
            });
            setBlogs(formattedData);
        } catch (err) {
            console.log(err);
        } finally {
            setLoading(false);
        }
    };

    const searchUsers = async () => {
        if (!query) return;
        try {
            const { data } = await axios.get(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/search-users",
                { params: { query } }
            );
            setUsers(data.data);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        if (query) {
            setSearchInput(query);
            resetState();
            searchBlogs({ page: 1, create_new_arr: true });
            searchUsers();
        }
    }, [query]);

    const resetState = () => {
        setBlogs(null);
        setUsers(null);
    };

    const handleSearch = (e) => {
        if (e.key === "Enter" && searchInput.trim()) {
            navigate(`/search/${searchInput.trim()}`);
        }
    };

    // Show search input when no query
    if (!query) {
        return (
            <AnimationWrapper>
                <section className="search-page">
                    <div className="search-page-container">
                        <div className="search-empty-state">
                            <i className="fi fi-rr-search text-6xl text-gray-300 mb-4"></i>
                            <h1 className="text-2xl font-semibold text-gray-800 mb-2">Search CheeseTalk</h1>
                            <p className="text-gray-500 mb-6">Find articles, stories, and writers</p>
                            <div className="search-input-large">
                                <i className="fi fi-rr-search"></i>
                                <input
                                    type="text"
                                    placeholder="Type to search..."
                                    value={searchInput}
                                    onChange={(e) => setSearchInput(e.target.value)}
                                    onKeyDown={handleSearch}
                                    autoFocus
                                />
                            </div>
                        </div>
                    </div>
                </section>
            </AnimationWrapper>
        );
    }

    return (
        <AnimationWrapper>
            <section className="search-page">
                <div className="search-page-container">
                    {/* Main Content */}
                    <div className="search-main">
                        <div className="search-header">
                            <Link to="/" className="back-btn">
                                <i className="fi fi-rr-arrow-left"></i>
                            </Link>
                            <div className="search-title-wrapper">
                                <h1 className="search-title">
                                    Results for <span className="search-query">"{query}"</span>
                                </h1>
                                {blogs && (
                                    <span className="search-count">{blogs.totalDocs || 0} blogs found</span>
                                )}
                            </div>
                        </div>

                        <InPageNavigation
                            routes={[`Search Results`, "Users Found"]}
                            defaultHidden={["Users Found"]}
                        >
                            {/* Blogs Results */}
                            <div className="search-results">
                                {loading && !blogs ? (
                                    <div className="loading-container">
                                        <Loader />
                                        <p className="loading-text">Searching...</p>
                                    </div>
                                ) : blogs === null ? (
                                    <Loader />
                                ) : blogs.results.length ? (
                                    <>
                                        {blogs.results.map((blog, i) => (
                                            <AnimationWrapper key={i} transition={{ duration: 0.3, delay: i * 0.08 }}>
                                                <BlogPostCard
                                                    content={blog}
                                                    author={blog.author.personal_info}
                                                />
                                            </AnimationWrapper>
                                        ))}
                                        <LoadMoreDataBtn state={blogs} fetchDataFun={searchBlogs} />
                                    </>
                                ) : (
                                    <NoDataMessage message={`No blogs found for "${query}"`} />
                                )}
                            </div>

                            {/* Users Results */}
                            <div className="users-results">
                                {users === null ? (
                                    <Loader />
                                ) : users.length ? (
                                    users.map((user, i) => (
                                        <AnimationWrapper key={i} transition={{ duration: 0.3, delay: i * 0.08 }}>
                                            <UserCard user={user} />
                                        </AnimationWrapper>
                                    ))
                                ) : (
                                    <NoDataMessage message={`No users found matching "${query}"`} />
                                )}
                            </div>
                        </InPageNavigation>
                    </div>

                    {/* Sidebar - Users Found */}
                    <div className="search-sidebar">
                        <div className="sidebar-section">
                            <div className="sidebar-header">
                                <div className="sidebar-icon">
                                    <i className="fi fi-rr-users"></i>
                                </div>
                                <h3>Users Found</h3>
                            </div>
                            <div className="users-list">
                                {users === null ? (
                                    <Loader />
                                ) : users.length ? (
                                    users.slice(0, 5).map((user, i) => (
                                        <AnimationWrapper key={i} transition={{ duration: 0.3, delay: i * 0.1 }}>
                                            <UserCard user={user} />
                                        </AnimationWrapper>
                                    ))
                                ) : (
                                    <p className="no-users-text">No users found</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </AnimationWrapper>
    );
};

export default SearchPage;
