import { useContext } from "react";
import { BlogContext } from "../pages/blog.page";
import { Link } from "react-router-dom";
import { UserContext } from "../App";
import toast from "react-hot-toast";
import axios from "axios";

const BlogInteraction = () => {
    const {
        blog,
        blog: { _id, blog_id, title, activity, activity: { total_likes, total_comments }, author: { personal_info: { username: author_username } } },
        setBlog,
        isLikedByUser,
        setIsLikedByUser,
        setCommentsWrapper
    } = useContext(BlogContext);

    const { userAuth: { username, access_token } } = useContext(UserContext);

    const handleLike = () => {
        if (!access_token) {
            return toast.error("Please login to like this blog");
        }

        // Calculate new values based on current state
        const newLikedState = !isLikedByUser;
        const newLikeCount = newLikedState ? total_likes + 1 : Math.max(0, total_likes - 1);

        // Optimistic UI update
        setIsLikedByUser(newLikedState);
        setBlog(prev => ({
            ...prev,
            activity: {
                ...prev.activity,
                total_likes: Math.max(0, newLikeCount)
            }
        }));

        axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/like-blog", {
            _id, isLikedByUser
        }, {
            headers: { 'Authorization': `Bearer ${access_token}` }
        })
            .catch(err => {
                console.log(err);
                // Revert on error
                setIsLikedByUser(!newLikedState);
                setBlog(prev => ({
                    ...prev,
                    activity: {
                        ...prev.activity,
                        total_likes: Math.max(0, total_likes)
                    }
                }));
            });
    };

    const handleShare = () => {
        const url = window.location.href;

        if (navigator.share) {
            navigator.share({
                title: title,
                url: url
            }).catch(err => console.log(err));
        } else {
            navigator.clipboard.writeText(url);
            toast.success("Link copied to clipboard!");
        }
    };

    const handleTwitterShare = () => {
        const url = window.location.href;
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
    };

    return (
        <div className="blog-interaction-bar">
            <div className="interaction-left">
                {/* Like Button */}
                <button
                    className={`interaction-btn like-btn ${isLikedByUser ? "liked" : ""}`}
                    onClick={handleLike}
                >
                    <i className={`fi ${isLikedByUser ? "fi-sr-heart" : "fi-rr-heart"}`}></i>
                    <span>{total_likes}</span>
                </button>

                {/* Comment Button */}
                <button
                    className="interaction-btn comment-btn"
                    onClick={() => setCommentsWrapper(prev => !prev)}
                >
                    <i className="fi fi-rr-comment-dots"></i>
                    <span>{total_comments}</span>
                </button>
            </div>

            <div className="interaction-right">
                {/* Twitter Share */}
                <button
                    className="interaction-btn share-btn"
                    onClick={handleTwitterShare}
                    title="Share on Twitter"
                >
                    <i className="fi fi-brands-twitter"></i>
                </button>

                {/* Copy Link */}
                <button
                    className="interaction-btn share-btn"
                    onClick={handleShare}
                    title="Copy Link"
                >
                    <i className="fi fi-rr-link-alt"></i>
                </button>

                {/* Edit Button - Only for author */}
                {username === author_username && (
                    <Link to={`/editor/${blog_id}`} className="interaction-btn edit-btn">
                        <i className="fi fi-rr-edit"></i>
                        <span>Edit</span>
                    </Link>
                )}
            </div>
        </div>
    );
};

export default BlogInteraction;
