import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { UserContext } from "../App";
import { filterPaginationData } from "../common/filter-pagination-data";
import InPageNavigation from "../components/inpage-navigation.component";
import Loader from "../components/loader.component";
import AnimationWrapper from "../common/page-animation";
import NoDataMessage from "../components/nodata.component";
import ManagePublishedBlogCard, { ManageDraftBlogCard } from "../components/manage-blogcard.component";
import LoadMoreDataBtn from "../components/load-more.component";
import { useSearchParams } from "react-router-dom";

const ManageBlogs = () => {
    const [blogs, setBlogs] = useState(null);
    const [drafts, setDrafts] = useState(null);
    const [query, setQuery] = useState("");

    const { userAuth: { access_token } } = useContext(UserContext);

    const [searchParams] = useSearchParams();
    const activeTab = searchParams.get("tab");

    const getBlogs = async ({ page, draft, deletedDocCount = 0 }) => {
        try {
            const { data } = await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/user-written-blogs",
                { page, draft, query, deletedDocCount },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            const formattedData = await filterPaginationData({
                state: draft ? drafts : blogs,
                data: data.data || data,
                page,
                user: access_token,
                countRoute: "/api/user-written-blogs-count",
                data_to_send: { draft, query }
            });

            if (draft) {
                setDrafts(formattedData);
            } else {
                setBlogs(formattedData);
            }
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        if (access_token) {
            if (blogs === null) {
                getBlogs({ page: 1, draft: false });
            }
            if (drafts === null) {
                getBlogs({ page: 1, draft: true });
            }
        }
    }, [access_token, blogs, drafts, query]);

    const handleSearch = (e) => {
        const searchQuery = e.target.value;

        setQuery(searchQuery);

        if (e.keyCode === 13 && searchQuery.length) {
            setBlogs(null);
            setDrafts(null);
        }
    };

    const handleSearchChange = (e) => {
        if (!e.target.value.length) {
            setQuery("");
            setBlogs(null);
            setDrafts(null);
        }
    };

    return (
        <div className="manage-blogs-page">
            <h1 className="manage-blogs-title">Manage Blogs</h1>

            <div className="manage-search-box">
                <i className="fi fi-rr-search"></i>
                <input
                    type="text"
                    placeholder="Search blogs..."
                    className="manage-search-input"
                    onChange={handleSearchChange}
                    onKeyDown={handleSearch}
                />
            </div>

            <InPageNavigation
                routes={["Published Blogs", "Drafts"]}
                defaultActiveIndex={activeTab !== "draft" ? 0 : 1}
            >
                {/* Published Blogs */}
                {blogs === null ? (
                    <Loader />
                ) : blogs.results.length ? (
                    <>
                        {blogs.results.map((blog, i) => (
                            <AnimationWrapper key={blog.blog_id} transition={{ delay: i * 0.04 }}>
                                <ManagePublishedBlogCard
                                    blog={{ ...blog, index: i, setStateFunc: setBlogs }}
                                />
                            </AnimationWrapper>
                        ))}

                        <LoadMoreDataBtn
                            state={blogs}
                            fetchDataFun={getBlogs}
                            additionalParam={{ draft: false, deletedDocCount: blogs.deletedDocCount }}
                        />
                    </>
                ) : (
                    <NoDataMessage message="No published blogs yet" />
                )}

                {/* Drafts */}
                {drafts === null ? (
                    <Loader />
                ) : drafts.results.length ? (
                    <>
                        {drafts.results.map((blog, i) => (
                            <AnimationWrapper key={blog.blog_id} transition={{ delay: i * 0.04 }}>
                                <ManageDraftBlogCard
                                    blog={{ ...blog, index: i, setStateFunc: setDrafts }}
                                />
                            </AnimationWrapper>
                        ))}

                        <LoadMoreDataBtn
                            state={drafts}
                            fetchDataFun={getBlogs}
                            additionalParam={{ draft: true, deletedDocCount: drafts.deletedDocCount }}
                        />
                    </>
                ) : (
                    <NoDataMessage message="No drafts yet" />
                )}
            </InPageNavigation>
        </div>
    );
};

export default ManageBlogs;