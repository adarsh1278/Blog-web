import { useContext } from "react";
import AnimationWrapper from "../common/page-animation";
import { EditorContext } from "../pages/editor.pages";
import Tag from "./tags.component";
import { Toaster, toast } from "react-hot-toast";
import { UserContext } from "../App";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const PublishForm = () => {
    const { blog_id } = useParams();

    let characterLimit = 200;
    let tagLimit = 10;

    let { blog, blog: { banner, title, tags, des, content }, setBlog, setEditorState } = useContext(EditorContext);
    let { userAuth: { access_token } } = useContext(UserContext);
    let navigate = useNavigate();

    const handleCloseEvent = () => {
        setEditorState("editor");
    }

    const handleBlogTitleChange = (e) => {
        let input = e.target;
        setBlog({ ...blog, title: input.value });
    }

    const handleBlogDesChange = (e) => {
        let input = e.target;
        setBlog({ ...blog, des: input.value });
    }

    const handleKeyDown = (e) => {
        if (e.keyCode === 13) {
            e.preventDefault();
        }
    }

    const handleTagKeyDown = (e) => {
        if (e.keyCode === 13 || e.keyCode === 188) {
            e.preventDefault();
            let tag = e.target.value.trim();

            if (tags.length < tagLimit) {
                if (!tags.includes(tag) && tag.length) {
                    setBlog({ ...blog, tags: [...tags, tag] });
                }
            } else {
                toast.error(`You can add max ${tagLimit} tags`);
            }
            e.target.value = "";
        }
    }

    const publishBlog = (e) => {
        if (e.target.className.includes("disable")) {
            return;
        }

        if (!title.length) {
            return toast.error("Write blog title before publishing");
        }
        if (!des.length || des.length > characterLimit) {
            return toast.error(`Write a description within ${characterLimit} characters`);
        }
        if (!tags.length) {
            return toast.error("Enter at least 1 tag to help rank your blog");
        }

        let loadingToast = toast.loading(blog_id ? "Updating..." : "Publishing...");
        e.target.classList.add('disable');

        let blogObj = {
            title,
            banner,
            des,
            content,
            tags,
            draft: false
        };

        // Include blog_id for updates
        if (blog_id) {
            blogObj.id = blog_id;
        }

        axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/create-blog", blogObj, {
            headers: {
                'Authorization': `Bearer ${access_token}`
            }
        })
            .then(() => {
                e.target.classList.remove('disable');
                toast.dismiss(loadingToast);
                toast.success(blog_id ? "Updated! ✨" : "Published! 🎉");

                setTimeout(() => {
                    navigate("/dashboard/blogs");
                }, 500);
            })
            .catch(({ response }) => {
                e.target.classList.remove('disable');
                toast.dismiss(loadingToast);
                return toast.error(response?.data?.error || "Something went wrong");
            });
    }

    const saveDraft = (e) => {
        if (e.target.className.includes("disable")) {
            return;
        }

        if (!title.length) {
            return toast.error("Write blog title before saving as draft");
        }

        let loadingToast = toast.loading("Saving Draft...");
        e.target.classList.add('disable');

        let blogObj = {
            title,
            banner,
            des,
            content,
            tags,
            draft: true
        };

        // Include blog_id for updates
        if (blog_id) {
            blogObj.id = blog_id;
        }

        axios.post(import.meta.env.VITE_SERVER_DOMAIN + "/api/create-blog", blogObj, {
            headers: {
                'Authorization': `Bearer ${access_token}`
            }
        })
            .then(() => {
                e.target.classList.remove('disable');
                toast.dismiss(loadingToast);
                toast.success("Draft Saved! 📝");

                setTimeout(() => {
                    navigate("/dashboard/blogs?tab=draft");
                }, 500);
            })
            .catch(({ response }) => {
                e.target.classList.remove('disable');
                toast.dismiss(loadingToast);
                return toast.error(response?.data?.error || "Something went wrong");
            });
    }

    return (
        <AnimationWrapper>
            <section className="publish-section">
                <Toaster />

                {/* Close Button */}
                <button className="publish-close-btn" onClick={handleCloseEvent}>
                    <i className="fi fi-br-cross"></i>
                </button>

                <div className="publish-container">

                    {/* Preview Side */}
                    <div className="publish-preview">
                        <p className="publish-label">Preview</p>
                        <div className="publish-preview-card">
                            <div className="publish-preview-banner">
                                <img src={banner} alt="Blog banner" />
                            </div>
                            <h1 className="publish-preview-title">{title}</h1>
                            <p className="publish-preview-des">{des}</p>
                        </div>
                    </div>

                    {/* Form Side */}
                    <div className="publish-form">

                        {/* Blog Title */}
                        <div className="publish-field">
                            <label className="publish-label">Blog Title</label>
                            <input
                                type="text"
                                placeholder="Enter your blog title"
                                defaultValue={title}
                                className="publish-input"
                                onChange={handleBlogTitleChange}
                            />
                        </div>

                        {/* Short Description */}
                        <div className="publish-field">
                            <label className="publish-label">Short Description</label>
                            <textarea
                                maxLength={characterLimit}
                                defaultValue={des}
                                className="publish-textarea"
                                placeholder="Write a short description about your blog..."
                                onChange={handleBlogDesChange}
                                onKeyDown={handleKeyDown}
                            ></textarea>
                            <p className="publish-char-count">
                                {characterLimit - des.length} characters left
                            </p>
                        </div>

                        {/* Topics/Tags */}
                        <div className="publish-field">
                            <label className="publish-label">
                                Topics
                                <span className="publish-label-hint">( Helps in searching and ranking your blog )</span>
                            </label>
                            <div className="publish-tags-container">
                                <input
                                    type="text"
                                    placeholder="Press Enter to add a topic"
                                    className="publish-tag-input"
                                    onKeyDown={handleTagKeyDown}
                                />
                                <div className="publish-tags-list">
                                    {tags.map((tag, i) => (
                                        <Tag tag={tag} key={i} tagIndex={i} />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Buttons */}
                        <div className="publish-buttons">
                            <button className="publish-btn" onClick={publishBlog}>
                                <span>Publish Now</span>
                                <i className="fi fi-rr-paper-plane"></i>
                            </button>
                            <button className="publish-draft-btn" onClick={saveDraft}>
                                <span>Save as Draft</span>
                            </button>
                        </div>

                    </div>
                </div>
            </section>
        </AnimationWrapper>
    )
}

export default PublishForm;
