import { Link, useNavigate } from "react-router-dom";
import logo from "../imgs/logo.png";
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
                <Link to="/" className="flex-none w-10">
                    <img src={logo} className="w-full" />
                </Link>
                <p className="max-md:hidden text-[#1C1C1C] line-clamp-1 w-full font-medium">
                    {title.length ? title : "New Blog"}
                </p>

                <div className="flex gap-4 ml-auto">
                    <button className="btn-dark py-2" onClick={handlePublishEvent}>
                        Publish
                    </button>
                    <button className="btn-light py-2" onClick={handleSaveDraft}>
                        Save Draft
                    </button>
                </div>
            </nav>
            <Toaster />
            <AnimationWrapper>
                <section>
                    <div className="mx-auto max-w-[720px] w-full">
                        <div className="relative aspect-video hover:opacity-80 bg-white border-4 border-[#F3F3F3] rounded-xl overflow-hidden transition-all">
                            <label htmlFor="uploadBanner">
                                <img
                                    src={banner}
                                    className="z-20 object-cover w-full h-full"
                                    onError={(e) => { e.target.src = defaultBanner }}
                                />
                                <input
                                    id="uploadBanner"
                                    type="file"
                                    accept=".png, .jpg, .jpeg"
                                    hidden
                                    onChange={handleBannerUpload}
                                />
                            </label>
                        </div>

                        <textarea
                            defaultValue={title}
                            placeholder="Blog Title"
                            className="text-[2.5rem] font-semibold w-full h-20 outline-none resize-none mt-8 leading-tight placeholder:text-[#9CA3AF] bg-transparent"
                            onKeyDown={handleTitleKeyDown}
                            onChange={handleTitleChange}
                        ></textarea>

                        <hr className="w-full opacity-10 my-5 border-[#E5E7EB]" />

                        <div id="textEditor" className="font-inter"></div>

                    </div>
                </section>
            </AnimationWrapper>
        </>
    )
}

export default BlogEditor;
