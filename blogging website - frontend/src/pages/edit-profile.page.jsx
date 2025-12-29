import { useContext, useEffect, useRef, useState } from "react";
import { UserContext } from "../App";
import axios from "axios";
import toast from "react-hot-toast";
import Loader from "../components/loader.component";
import AnimationWrapper from "../common/page-animation";
import InputBox from "../components/input.component";
import { storeInSession } from "../common/session";

const EditProfile = () => {
    const bioLimit = 200;

    const { userAuth, userAuth: { access_token }, setUserAuth } = useContext(UserContext);

    const [profile, setProfile] = useState({});
    const [loading, setLoading] = useState(true);
    const [charactersLeft, setCharactersLeft] = useState(bioLimit);
    const [updatedProfileImg, setUpdatedProfileImg] = useState(null);
    const [uploading, setUploading] = useState(false);

    const profileImgRef = useRef();

    const {
        personal_info: { fullname, username: profile_username, profile_img, email, bio } = {},
        social_links = {}
    } = profile;

    useEffect(() => {
        if (access_token) {
            axios.get(import.meta.env.VITE_SERVER_DOMAIN + "/api/get-profile/" + userAuth.username)
                .then(({ data }) => {
                    setProfile(data.data || data);
                    setLoading(false);
                })
                .catch(err => {
                    console.log(err);
                    setLoading(false);
                });
        }
    }, [access_token]);

    useEffect(() => {
        if (bio !== undefined) {
            setCharactersLeft(bioLimit - (bio?.length || 0));
        }
    }, [bio]);

    const handleCharacterChange = (e) => {
        setCharactersLeft(bioLimit - e.target.value.length);
    };

    const handleImagePreview = (e) => {
        const file = e.target.files[0];
        if (file) {
            profileImgRef.current.src = URL.createObjectURL(file);
            setUpdatedProfileImg(file);
        }
    };

    const handleImageUpload = async () => {
        if (!updatedProfileImg) return null;

        setUploading(true);
        const loadingToast = toast.loading("Uploading image...");

        try {
            const formData = new FormData();
            formData.append("image", updatedProfileImg);

            const { data } = await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/upload-image",
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                        "Authorization": `Bearer ${access_token}`
                    }
                }
            );

            toast.dismiss(loadingToast);
            toast.success("Image uploaded!");
            setUploading(false);
            return data.data?.url || data.url;
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error("Failed to upload image");
            setUploading(false);
            return null;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const form = e.target;
        const formData = new FormData(form);

        const username = formData.get("username");
        const bio = formData.get("bio");

        // Validate
        if (username.length < 3) {
            return toast.error("Username must be at least 3 characters");
        }
        if (bio.length > bioLimit) {
            return toast.error(`Bio must be under ${bioLimit} characters`);
        }

        const loadingToast = toast.loading("Updating profile...");

        try {
            // Upload image if changed
            let profile_img_url = null;
            if (updatedProfileImg) {
                profile_img_url = await handleImageUpload();
            }

            const updateData = {
                username,
                bio,
                social_links: {
                    youtube: formData.get("youtube"),
                    instagram: formData.get("instagram"),
                    facebook: formData.get("facebook"),
                    twitter: formData.get("twitter"),
                    github: formData.get("github"),
                    website: formData.get("website")
                }
            };

            if (profile_img_url) {
                updateData.profile_img = profile_img_url;
            }

            const { data } = await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/update-profile",
                updateData,
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            // Update session
            if (data.data?.username !== userAuth.username) {
                const newUserAuth = {
                    ...userAuth,
                    username: data.data?.username || username
                };
                storeInSession("user", JSON.stringify(newUserAuth));
                setUserAuth(newUserAuth);
            }

            if (profile_img_url) {
                const newUserAuth = {
                    ...userAuth,
                    profile_img: profile_img_url,
                    username: data.data?.username || username
                };
                storeInSession("user", JSON.stringify(newUserAuth));
                setUserAuth(newUserAuth);
            }

            toast.dismiss(loadingToast);
            toast.success("Profile updated!");
            setUpdatedProfileImg(null);
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.error || "Failed to update profile");
        }
    };

    return (
        <AnimationWrapper>
            {loading ? (
                <Loader />
            ) : (
                <form className="edit-profile-form" onSubmit={handleSubmit}>
                    <h1 className="edit-profile-title">Edit Profile</h1>

                    {/* Profile Image */}
                    <div className="profile-img-section">
                        <label htmlFor="uploadImg" className="profile-img-label">
                            <img
                                ref={profileImgRef}
                                src={profile_img}
                                alt="profile"
                                className="profile-img-preview"
                            />
                            <div className="profile-img-overlay">
                                <i className="fi fi-rr-camera"></i>
                            </div>
                        </label>
                        <input
                            type="file"
                            id="uploadImg"
                            accept=".png, .jpg, .jpeg"
                            hidden
                            onChange={handleImagePreview}
                        />
                        <button
                            type="button"
                            className="upload-img-btn"
                            onClick={() => document.getElementById("uploadImg").click()}
                            disabled={uploading}
                        >
                            Upload
                        </button>
                    </div>

                    {/* Personal Info */}
                    <div className="form-grid">
                        <div className="form-group">
                            <InputBox
                                name="fullname"
                                type="text"
                                value={fullname}
                                placeholder="Full Name"
                                icon="fi-rr-user"
                                disabled={true}
                            />
                        </div>

                        <div className="form-group">
                            <InputBox
                                name="email"
                                type="email"
                                value={email}
                                placeholder="Email"
                                icon="fi-rr-envelope"
                                disabled={true}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <InputBox
                            name="username"
                            type="text"
                            value={profile_username}
                            placeholder="Username"
                            icon="fi-rr-at"
                        />
                        <p className="form-hint">Username will be used to search and will be visible to all users</p>
                    </div>

                    {/* Bio */}
                    <div className="form-group">
                        <textarea
                            name="bio"
                            maxLength={bioLimit}
                            defaultValue={bio}
                            placeholder="Write something about yourself..."
                            className="bio-textarea"
                            onChange={handleCharacterChange}
                        />
                        <p className="characters-left">{charactersLeft} characters left</p>
                    </div>

                    {/* Social Links */}
                    <div className="social-links-section">
                        <h2 className="section-title">Add Your Social Handles</h2>

                        <div className="form-grid">
                            <InputBox
                                name="youtube"
                                type="text"
                                value={social_links.youtube}
                                placeholder="https://"
                                icon="fi-brands-youtube"
                            />
                            <InputBox
                                name="instagram"
                                type="text"
                                value={social_links.instagram}
                                placeholder="https://"
                                icon="fi-brands-instagram"
                            />
                            <InputBox
                                name="facebook"
                                type="text"
                                value={social_links.facebook}
                                placeholder="https://"
                                icon="fi-brands-facebook"
                            />
                            <InputBox
                                name="twitter"
                                type="text"
                                value={social_links.twitter}
                                placeholder="https://"
                                icon="fi-brands-twitter"
                            />
                            <InputBox
                                name="github"
                                type="text"
                                value={social_links.github}
                                placeholder="https://"
                                icon="fi-brands-github"
                            />
                            <InputBox
                                name="website"
                                type="text"
                                value={social_links.website}
                                placeholder="https://"
                                icon="fi-rr-globe"
                            />
                        </div>
                    </div>

                    <button type="submit" className="update-btn">
                        Update
                    </button>
                </form>
            )}
        </AnimationWrapper>
    );
};

export default EditProfile;