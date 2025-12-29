import { useContext, useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { UserContext } from "../App";

const NotificationCommentField = ({ _id, blog_author, index, replyingTo, setReplying, notification_id, notificationData }) => {
    const [comment, setComment] = useState("");

    const { userAuth: { access_token } } = useContext(UserContext);
    const { notifications, setNotifications } = notificationData;

    const handleSubmit = async () => {
        if (!comment.length) {
            return toast.error("Write something to reply");
        }

        const loadingToast = toast.loading("Posting reply...");

        try {
            const { data } = await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/add-comment",
                {
                    _id,
                    blog_author: blog_author._id,
                    comment,
                    replying_to: replyingTo,
                    notification_id
                },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            toast.dismiss(loadingToast);
            toast.success("Reply posted!");

            setReplying(false);

            // Update notification with reply
            notifications.results[index].reply = {
                comment,
                _id: data.data?._id || data._id
            };

            setNotifications({ ...notifications });
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.error || "Failed to post reply");
        }
    };

    return (
        <div className="notification-reply-field">
            <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a reply..."
            />
            <div className="reply-actions">
                <button className="cancel-btn" onClick={() => setReplying(false)}>
                    Cancel
                </button>
                <button className="submit-btn" onClick={handleSubmit}>
                    Reply
                </button>
            </div>
        </div>
    );
};

export default NotificationCommentField;