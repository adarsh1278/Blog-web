import { useContext } from "react";
import { BlogContext } from "../pages/blog.page";
import CommentField from "./comment-field.component";
import axios from "axios";
import NoDataMessage from "./nodata.component";
import AnimationWrapper from "../common/page-animation";
import CommentCard from "./comment-card.component";

export const fetchComments = async ({ skip = 0, blog_id, setParentCommentCountFun, comment_array = null }) => {
    let res = { results: [] };

    try {
        const { data } = await axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/get-blog-comments", { blog_id, skip });
        const comments = data.data || data;

        if (Array.isArray(comments)) {
            comments.forEach(comment => {
                comment.childrenLevel = 0;
            });

            setParentCommentCountFun(prev => prev + comments.length);

            if (comment_array === null) {
                res = { results: comments };
            } else {
                res = { results: [...comment_array, ...comments] };
            }
        }
    } catch (err) {
        console.log("Error fetching comments:", err);
    }

    return res;
};

const CommentsContainer = () => {
    const {
        blog,
        blog: { _id, title, comments: { results: commentsArr } = { results: [] }, activity: { total_parent_comments } = { total_parent_comments: 0 } },
        setBlog,
        commentsWrapper,
        setCommentsWrapper,
        totalParentCommentsLoaded,
        setTotalParentCommentsLoaded
    } = useContext(BlogContext);

    const loadMoreComments = async () => {
        const newComments = await fetchComments({
            skip: totalParentCommentsLoaded,
            blog_id: _id,
            setParentCommentCountFun: setTotalParentCommentsLoaded,
            comment_array: commentsArr
        });

        setBlog(prev => ({
            ...prev,
            comments: newComments
        }));
    };

    return (
        <div className={`comments-container ${commentsWrapper ? "show" : ""}`}>
            {/* Overlay */}
            <div
                className="comments-overlay"
                onClick={() => setCommentsWrapper(false)}
            ></div>

            {/* Comments Panel */}
            <div className="comments-panel">
                {/* Header */}
                <div className="comments-header">
                    <h2 className="comments-title">
                        <i className="fi fi-rr-comment-dots"></i>
                        Comments
                        <span className="comments-count">({commentsArr?.length || 0})</span>
                    </h2>
                    <button
                        className="comments-close-btn"
                        onClick={() => setCommentsWrapper(false)}
                    >
                        <i className="fi fi-rr-cross"></i>
                    </button>
                </div>

                {/* Blog Title Reference */}
                <p className="comments-blog-title">{title}</p>

                <hr className="comments-divider" />

                {/* Comment Input */}
                <CommentField action="comment" />

                {/* Comments List */}
                <div className="comments-list">
                    {commentsArr && commentsArr.length ? (
                        commentsArr.map((comment, i) => (
                            <AnimationWrapper key={comment._id || i} transition={{ duration: 0.3, delay: i * 0.05 }}>
                                <CommentCard
                                    index={i}
                                    leftVal={comment.childrenLevel * 4}
                                    commentData={comment}
                                />
                            </AnimationWrapper>
                        ))
                    ) : (
                        <NoDataMessage message="No comments yet. Be the first to share your thoughts!" />
                    )}
                </div>

                {/* Load More Button */}
                {total_parent_comments > totalParentCommentsLoaded && (
                    <button
                        className="load-more-comments-btn"
                        onClick={loadMoreComments}
                    >
                        <i className="fi fi-rr-arrow-down"></i>
                        Load More Comments
                    </button>
                )}
            </div>
        </div>
    );
};

export default CommentsContainer;
