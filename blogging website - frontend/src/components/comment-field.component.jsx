import { useContext, useState } from "react";
import { UserContext } from "../App";
import toast from "react-hot-toast";
import axios from "axios";
import { BlogContext } from "../pages/blog.page";

const CommentField = ({ action, index = undefined, replyingTo = undefined, setReplying }) => {
    const [comment, setComment] = useState("");

    const { userAuth: { access_token, username, fullname, profile_img } } = useContext(UserContext);

    const {
        blog,
        blog: { _id, author: { _id: blog_author }, comments, comments: { results: commentsArr } = { results: [] }, activity, activity: { total_comments, total_parent_comments } },
        setBlog,
        setTotalParentCommentsLoaded
    } = useContext(BlogContext);

    const handleComment = () => {
        if (!access_token) {
            return toast.error("Please login to leave a comment");
        }

        if (!comment.length) {
            return toast.error("Write something to leave a comment");
        }

        if (!blog_author) {
            return toast.error("Unable to post comment. Please refresh the page.");
        }

        axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/add-comment", {
            _id, blog_author, comment, replying_to: replyingTo
        }, {
            headers: { 'Authorization': `Bearer ${access_token}` }
        })
            .then(({ data }) => {
                setComment("");

                const commentData = data.data || data;

                commentData.commented_by = {
                    personal_info: { username, profile_img, fullname }
                };

                let newCommentArr;

                if (replyingTo) {
                    // Add reply to parent comment
                    commentsArr[index].children.push(commentData._id);

                    commentData.childrenLevel = commentsArr[index].childrenLevel + 1;
                    commentData.parentIndex = index;

                    commentsArr[index].isReplyLoaded = true;

                    commentsArr.splice(index + 1, 0, commentData);

                    newCommentArr = commentsArr;

                    setReplying(false);
                } else {
                    // New parent comment
                    commentData.childrenLevel = 0;
                    newCommentArr = [commentData, ...commentsArr];
                }

                let parentCommentIncrementVal = replyingTo ? 0 : 1;

                setBlog({
                    ...blog,
                    comments: { ...comments, results: newCommentArr },
                    activity: {
                        ...activity,
                        total_comments: total_comments + 1,
                        total_parent_comments: total_parent_comments + parentCommentIncrementVal
                    }
                });

                setTotalParentCommentsLoaded(prev => prev + parentCommentIncrementVal);
                toast.success("Comment posted!");
            })
            .catch(err => {
                console.log(err);
                toast.error(err.response?.data?.error || "Error posting comment");
            });
    };

    return (
        <div className={`comment-field ${action === "reply" ? "comment-field-reply" : ""}`}>
            {!access_token ? (
                <p className="comment-login-prompt">
                    <a href="/signin" className="comment-login-link">Sign in</a> to leave a comment
                </p>
            ) : (
                <>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={action === "reply" ? "Write a reply..." : "Share your thoughts..."}
                        className="comment-textarea"
                    />
                    <div className="comment-field-actions">
                        {action === "reply" && (
                            <button
                                className="comment-cancel-btn"
                                onClick={() => setReplying(false)}
                            >
                                Cancel
                            </button>
                        )}
                        <button
                            className="comment-submit-btn"
                            onClick={handleComment}
                        >
                            {action === "reply" ? "Reply" : "Comment"}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default CommentField;
