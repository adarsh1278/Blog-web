import { Link } from "react-router-dom";
import logo from "../imgs/logo.png";
import AnimationWrapper from "../common/page-animation";
import defaultBanner from "../imgs/blog banner.png";
import { useState } from "react";
import { Toaster, toast } from "react-hot-toast";
import axios from "axios";

const BlogEditor = () => {

    const [blog, setBlog] = useState({
        title: '',
        banner: defaultBanner,
        content: [],
        tags: [],
        des: '',
        author: { personal_info: { } }
    })

    const { title, banner, content, tags, des, author } = blog;

    const handleBannerUpload = (e) => {
        let img = e.target.files[0];

        if(img){
            let loadingToast = toast.loading("Uploading...")
            let formData = new FormData();
            formData.append("image", img);

            axios.post("http://localhost:3000/upload-image", formData)
            .then(({ data }) => {
                toast.dismiss(loadingToast);
                toast.success("Uploaded 👍");
                setBlog({ ...blog, banner: data.url })
            })
            .catch(err => {
                toast.dismiss(loadingToast);
                return toast.error(err.message);
            })
        }
    }

    return (
        <>
            <nav className="navbar">
                <Link to="/" className="flex-none w-10">
                    <img src={logo} />
                </Link>
                <p className="max-md:hidden text-black line-clamp-1 w-full">
                    { title.length ? title : "New Blog" }
                </p>

                <div className="flex gap-4 ml-auto">
                    <button className="btn-dark py-2">
                        Publish
                    </button>
                    <button className="btn-light py-2">
                        Save Draft
                    </button>
                </div>
            </nav>
            <Toaster />
            <AnimationWrapper>
                <section>
                    <div className="mx-auto max-w-[900px] w-full">
                        <div className="relative aspect-video hover:opacity-80 bg-white border-4 border-grey">
                            <label htmlFor="uploadBanner">
                                <img 
                                    src={banner} 
                                    className="z-20"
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
                    </div>
                </section>
            </AnimationWrapper>
        </>
    )
}

export default BlogEditor;
