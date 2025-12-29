import { useContext, useState } from "react";
import { getDay } from "../common/date";
import { UserContext } from "../App";
import toast from "react-hot-toast";
import CommentField from "./comment-field.component";
import { BlogContext } from "../pages/blog.page";
import axios from "axios";

const CommentCard = ({ index, leftVal, commentData }) => {
    const {
        commented_by: { personal_info: { profile_img, fullname, username: commented_by_username } },
        commentedAt,
        comment,
        _id,
        children
    } = commentData;

    const { userAuth: { access_token, username } } = useContext(UserContext);
    const { blog, blog: { comments, activity, activity: { total_parent_comments }, author: { personal_info: { username: blog_author } } }, setBlog, setTotalParentCommentsLoaded } = useContext(BlogContext);

    const [isReplying, setIsReplying] = useState(false);

    const getParentIndex = () => {
        let startingPoint = index - 1;

        try {
            while (comments.results[startingPoint].childrenLevel >= commentData.childrenLevel) {
                startingPoint--;
            }
        } catch {
            startingPoint = undefined;
        }

        return startingPoint;
    };

    const removeCommentsCards = (startingPoint, isDelete = false) => {
        if (comments.results[startingPoint]) {
            while (comments.results[startingPoint].childrenLevel > commentData.childrenLevel) {
                comments.results.splice(startingPoint, 1);

                if (!comments.results[startingPoint]) {
                    break;
                }
            }
        }

        if (isDelete) {
            let parentIndex = getParentIndex();

            if (parentIndex !== undefined) {
                comments.results[parentIndex].children = comments.results[parentIndex].children.filter(child => child !== _id);

                if (!comments.results[parentIndex].children.length) {
                    comments.results[parentIndex].isReplyLoaded = false;
                }
            }

            comments.results.splice(index, 1);
        }

        if (commentData.childrenLevel === 0 && isDelete) {
            setTotalParentCommentsLoaded(prev => prev - 1);
        }

        setBlog({
            ...blog,
            comments: { results: comments.results },
            activity: {
                ...activity,
                total_parent_comments: total_parent_comments - (commentData.childrenLevel === 0 && isDelete ? 1 : 0)
            }
        });
    };

    const hideReplies = () => {
        commentData.isReplyLoaded = false;
        removeCommentsCards(index + 1);
    };

    const loadReplies = async ({ skip = 0, currentIndex = index }) => {
        if (children.length) {
            hideReplies();

            axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/get-replies", { _id, skip })
                .then(({ data: { replies } }) => {
                    commentData.isReplyLoaded = true;

                    for (let i = 0; i < replies.length; i++) {
                        replies[i].childrenLevel = commentData.childrenLevel + 1;

                        comments.results.splice(currentIndex + 1 + i + skip, 0, replies[i]);
                    }

                    setBlog({ ...blog, comments: { ...comments, results: comments.results } });
                })
                .catch(err => {
                    console.log(err);
                });
        }
    };

    const deleteComment = (e) => {
        e.target.setAttribute("disabled", true);

        axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/delete-comment", { _id }, {
            headers: { 'Authorization': `Bearer ${access_token}` }
        })
            .then(() => {
                e.target.removeAttribute("disabled");
                removeCommentsCards(index + 1, true);
                toast.success("Comment deleted");
            })
            .catch(err => {
                console.log(err);
                e.target.removeAttribute("disabled");
                toast.error("Error deleting comment");
            });
    };

    const LoadMoreRepliesButton = () => {
        let parentIndex = getParentIndex();

        if (comments.results[parentIndex]) {
            let button = <button
                onClick={() => loadReplies({ skip: index - parentIndex, currentIndex: parentIndex })}
                className="load-replies-btn"
            >
                Load More Replies
            </button>;

            if (comments.results[parentIndex].children.length > index - parentIndex) {
                return button;
            }
        }

        return null;
    };

    return (
        <div className="comment-card" style={{ paddingLeft: `${leftVal * 10}px` }}>
            <div className="comment-card-inner">
                {/* Author Info */}
                <div className="comment-author">
                    <img src={profile_img} alt={fullname} className="comment-avatar" />
                    <div className="comment-author-info">
                        <p className="comment-author-name">{fullname}</p>
                        <p className="comment-author-username">@{commented_by_username}</p>
                    </div>
                    <span className="comment-date">{getDay(commentedAt)}</span>
                </div>

                {/* Comment Text */}
                <p className="comment-text">{comment}</p>

                {/* Comment Actions */}
                <div className="comment-actions">
                    {/* Reply Button */}
                    {commentData.isReplyLoaded ? (
                        <button
                            className="comment-action-btn"
                            onClick={hideReplies}
                        >
                            <i className="fi fi-rr-comment-alt-minus"></i>
                            Hide Replies
                        </button>
                    ) : (
                        children && children.length > 0 && (
                            <button
                                className="comment-action-btn"
                                onClick={loadReplies}
                            >
                                <i className="fi fi-rr-comment-alt"></i>
                                {children.length} {children.length === 1 ? "Reply" : "Replies"}
                            </button>
                        )
                    )}

                    {/* Reply */}
                    <button
                        className="comment-action-btn"
                        onClick={() => setIsReplying(prev => !prev)}
                    >
                        <i className="fi fi-rr-redo"></i>
                        Reply
                    </button>

                    {/* Delete - Only for comment author or blog author */}
                    {(username === commented_by_username || username === blog_author) && (
                        <button
                            className="comment-action-btn comment-delete-btn"
                            onClick={deleteComment}
                        >
                            <i className="fi fi-rr-trash"></i>
                            Delete
                        </button>
                    )}
                </div>

                {/* Reply Input */}
                {isReplying && (
                    <CommentField
                        action="reply"
                        index={index}
                        replyingTo={_id}
                        setReplying={setIsReplying}
                    />
                )}
            </div>

            {/* Load More Replies */}
            <LoadMoreRepliesButton />
        </div>
    );
};

export default CommentCard;
