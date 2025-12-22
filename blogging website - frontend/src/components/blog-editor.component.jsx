import { Link, useNavigate } from "react-router-dom";
import AnimationWrapper from "../common/page-animation";
import defaultBanner from "../imgs/blog banner.png";
import { uploadImage } from "../common/aws";
import { useContext, useEffect, useRef } from "react";
import { Toaster, toast } from "react-hot-toast";
import { EditorContext } from "../pages/editor.pages";
import EditorJS from "@editorjs/editorjs";
import { tools } from "./tools.component";

const BlogEditor = () => {

    let { blog, blog: { title, banner, content, tags, des }, setBlog, textEditor, setTextEditor, setEditorState } = useContext(EditorContext)

    let navigate = useNavigate();

    useEffect(() => {
        if (!textEditor.isReady) {
            setTextEditor(new EditorJS({
                holder: "textEditor",
                data: content,
                tools: tools,
                placeholder: "Let's write an awesome story"
            }))
        }
    }, [])

    const handleBannerUpload = (e) => {
        let img = e.target.files[0];

        if (img) {
            let loadingToast = toast.loading("Uploading...")

            uploadImage(img).then((url) => {
                if (url) {
                    toast.dismiss(loadingToast);
                    toast.success("Uploaded 👍");
                    setBlog({ ...blog, banner: url })
                }
            })
                .catch(err => {
                    toast.dismiss(loadingToast);
                    return toast.error(err.message);
                })
        }
    }

    const handleTitleKeyDown = (e) => {
        if (e.keyCode == 13) { // enter key
            e.preventDefault();
        }
    }

    const handleTitleChange = (e) => {
        let input = e.target;
        input.style.height = 'auto';
        input.style.height = input.scrollHeight + "px";

        setBlog({ ...blog, title: input.value })
    }

    const handlePublishEvent = () => {
        if (!banner.length) {
            return toast.error("Upload a blog banner to publish it")
        }
        if (!title.length) {
            return toast.error("Write blog title to publish it")
        }

        if (textEditor.isReady) {
            textEditor.save().then(data => {
                if (data.blocks.length) {
                    setBlog({ ...blog, content: data })
                    setEditorState("publish")
                } else {
                    return toast.error("Write something in your blog to publish it")
                }
            })
                .catch((err) => {
                    console.log(err);
                })
        }
    }

    const handleSaveDraft = (e) => {
        if (e.target.className.includes("disable")) {
            return;
        }

        if (!title.length) {
            return toast.error("Write blog title to save it as a draft")
        }

        let loadingToast = toast.loading("Saving Draft...");

        e.target.classList.add('disable');

        if (textEditor.isReady) {
            textEditor.save().then(content => {

                // Simulation of saving
                setTimeout(() => {
                    toast.dismiss(loadingToast);
                    toast.success("Saved Draft 👍");
                    e.target.classList.remove('disable');
                }, 500);

            })
                .catch(err => {
                    toast.dismiss(loadingToast);
                    toast.error("Failed to save draft");
                    e.target.classList.remove('disable');
                })
        }
    }

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.ctrlKey && e.key === 's') {
                e.preventDefault();
                // Mock event object for handleSaveDraft
                handleSaveDraft({ target: { className: '', classList: { add: () => { }, remove: () => { } } } });
            }
            if (e.ctrlKey && e.shiftKey && e.key === 'p') {
                e.preventDefault();
                handlePublishEvent();
            }
        };

        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [textEditor, title, banner]);

    return (
        <>
            <nav className="navbar">
                <Link to="/" className="flex items-center gap-2 flex-none">
                    <span className="text-2xl">🧀</span>
                    <span className="brand-name">CheeseTalk</span>
                </Link>

                <p className="max-md:hidden text-[#6B7280] line-clamp-1 w-full text-sm ml-8">
                    {title.length ? title : "Untitled"}
                </p>

                <div className="flex gap-3 ml-auto items-center">
                    <button className="editor-draft-btn" onClick={handleSaveDraft}>
                        <i className="fi fi-rr-disk text-sm"></i>
                        <span className="hidden md:inline">Save Draft</span>
                    </button>
                    <button className="editor-publish-btn" onClick={handlePublishEvent}>
                        <span>Publish</span>
                        <i className="fi fi-rr-arrow-right text-sm"></i>
                    </button>
                </div>
            </nav>
            <Toaster />
            <AnimationWrapper>
                <section className="editor-section">
                    <div className="mx-auto max-w-[720px] w-full">

                        {/* Banner Upload */}
                        <div className="banner-upload-container">
                            <label htmlFor="uploadBanner" className="banner-upload-label">
                                {banner ? (
                                    <img
                                        src={banner}
                                        className="banner-image"
                                        onError={(e) => { e.target.src = defaultBanner }}
                                    />
                                ) : (
                                    <div className="banner-placeholder">
                                        <i className="fi fi-rr-picture text-3xl text-[#D1D5DB]"></i>
                                        <span className="text-[#9CA3AF] text-sm mt-2">Click to upload cover image</span>
                                    </div>
                                )}
                                <input
                                    id="uploadBanner"
                                    type="file"
                                    accept=".png, .jpg, .jpeg"
                                    hidden
                                    onChange={handleBannerUpload}
                                />
                            </label>
                        </div>

                        {/* Title Input */}
                        <textarea
                            defaultValue={title}
                            placeholder="Your story title..."
                            className="editor-title-input"
                            onKeyDown={handleTitleKeyDown}
                            onChange={handleTitleChange}
                        ></textarea>

                        {/* Editor */}
                        <div id="textEditor" className="editor-content"></div>

                    </div>
                </section>
            </AnimationWrapper>
        </>
    )
}

export default BlogEditor;
