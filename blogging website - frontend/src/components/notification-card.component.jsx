import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import { getRelativeTime } from "../common/date";
import NotificationCommentField from "./notification-comment-field.component";
import { UserContext } from "../App";
import axios from "axios";
import toast from "react-hot-toast";

const NotificationCard = ({ data, index, notificationState }) => {
    const [isReplying, setIsReplying] = useState(false);

    const { notifications, setNotifications } = notificationState;

    const {
        seen,
        type,
        reply,
        createdAt,
        comment,
        replied_on_comment,
        user,
        user: { personal_info: { fullname, username, profile_img } },
        blog: { _id, blog_id, title },
        _id: notification_id
    } = data;

    const { userAuth: { username: author_username, profile_img: author_profile_img, access_token } } = useContext(UserContext);

    const handleReplyClick = () => {
        setIsReplying(prev => !prev);
    };

    const handleDelete = async () => {
        const loadingToast = toast.loading("Deleting...");

        try {
            await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/delete-comment",
                { _id: comment._id },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            toast.dismiss(loadingToast);
            toast.success("Deleted!");

            setNotifications(prev => {
                let { results, totalDocs, deletedDocCount = 0 } = prev;
                results.splice(index, 1);

                return {
                    ...prev,
                    results,
                    totalDocs: totalDocs - 1,
                    deletedDocCount: deletedDocCount + 1
                };
            });
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error("Failed to delete");
        }
    };

    return (
        <div className={`notification-card ${!seen ? "unread" : ""}`}>
            <Link to={`/user/${username}`} className="notification-user-img">
                <img src={profile_img} alt={fullname} />
            </Link>

            <div className="notification-content">
                <div className="notification-header">
                    <Link to={`/user/${username}`} className="notification-username">
                        @{username}
                    </Link>
                    <span className="notification-action">
                        {type === "like" ? "liked your blog" :
                            type === "comment" ? "commented on" :
                                "replied on"}
                    </span>
                    <span className="notification-time">{getRelativeTime(createdAt)}</span>
                </div>

                <Link to={`/blog/${blog_id}`} className="notification-blog-title">
                    "{title}"
                </Link>

                {type !== "like" && comment?.comment && (
                    <p className="notification-comment">
                        {comment.comment}
                    </p>
                )}

                {type === "reply" && replied_on_comment?.comment && (
                    <div className="notification-replied-on">
                        <span>Reply to:</span>
                        <p>{replied_on_comment.comment}</p>
                    </div>
                )}

                <div className="notification-actions">
                    {type !== "like" && (
                        <>
                            <button
                                className="notification-action-btn reply"
                                onClick={handleReplyClick}
                            >
                                <i className="fi fi-rr-comment-alt"></i>
                                Reply
                            </button>

                            <button
                                className="notification-action-btn delete"
                                onClick={handleDelete}
                            >
                                <i className="fi fi-rr-trash"></i>
                                Delete
                            </button>
                        </>
                    )}
                </div>

                {isReplying && (
                    <NotificationCommentField
                        _id={_id}
                        blog_author={user}
                        index={index}
                        replyingTo={comment._id}
                        setReplying={setIsReplying}
                        notification_id={notification_id}
                        notificationData={notificationState}
                    />
                )}

                {reply && (
                    <div className="notification-your-reply">
                        <div className="reply-header">
                            <img src={author_profile_img} alt="You" />
                            <span>Your reply</span>
                        </div>
                        <p>{reply.comment}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationCard;