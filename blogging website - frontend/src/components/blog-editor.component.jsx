import { Link, useNavigate, useParams } from "react-router-dom";
import AnimationWrapper from "../common/page-animation";
import defaultBanner from "../imgs/blog banner.png";
import { uploadImage } from "../common/aws";
import { useContext, useEffect, useRef, useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import { EditorContext } from "../pages/editor.pages";
import EditorJS from "@editorjs/editorjs";
import { tools } from "./tools.component";

const BlogEditor = () => {
    const { blog_id } = useParams();
    const editorRef = useRef(null);
    const isInitialized = useRef(false);

    let { blog, blog: { title, banner, content, tags, des }, setBlog, textEditor, setTextEditor, setEditorState } = useContext(EditorContext)

    let navigate = useNavigate();

    // Parse content into EditorJS format
    const parseContentForEditor = (content) => {
        // If content is empty array or undefined
        if (!content || (Array.isArray(content) && content.length === 0)) {
            return { blocks: [] };
        }
        
        // If content is already in EditorJS format { blocks: [...] }
        if (content && typeof content === 'object' && !Array.isArray(content) && content.blocks) {
            return content;
        }
        
        // If content is an array of blocks
        if (Array.isArray(content)) {
            // Check if it's array of block objects
            if (content[0] && typeof content[0] === 'object' && content[0].type) {
                return { blocks: content };
            }
            // It might be the full editorjs output stored as array
            return { blocks: content };
        }
        
        return { blocks: [] };
    };

    useEffect(() => {
        // Wait for title to be loaded if we're editing an existing blog
        if (blog_id && !title) {
            return;
        }

        // Prevent multiple initializations
        if (isInitialized.current) {
            return;
        }

        const initEditor = async () => {
            // Cleanup any existing instance
            if (editorRef.current) {
                try {
                    await editorRef.current.destroy();
                } catch (e) {
                    console.log("Error destroying editor:", e);
                }
                editorRef.current = null;
            }

            const editorData = parseContentForEditor(content);
            console.log("Initializing editor with data:", editorData);

            const editor = new EditorJS({
                holder: "textEditor",
                data: editorData,
                tools: tools,
                placeholder: "Let's write an awesome story",
                onReady: () => {
                    editorRef.current = editor;
                    isInitialized.current = true;
                }
            });

            setTextEditor(editor);
        };

        // Small delay to ensure DOM is ready
        const timer = setTimeout(initEditor, 100);

        return () => {
            clearTimeout(timer);
        };
    }, [blog_id, title]);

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
                            key={blog_id || 'new'}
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
