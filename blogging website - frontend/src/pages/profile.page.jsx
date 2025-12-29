import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import AnimationWrapper from "../common/page-animation";
import Loader from "../components/loader.component";
import { UserContext } from "../App";
import { getFullDay } from "../common/date";

export const profileDataStructure = {
    personal_info: {
        fullname: "",
        username: "",
        profile_img: "",
        bio: "",
    },
    account_info: {
        total_posts: 0,
        total_reads: 0,
    },
    social_links: {},
    joinedAt: ""
};

const ProfilePage = () => {
    const { id: profileId } = useParams();
    const [profile, setProfile] = useState(profileDataStructure);
    const [loading, setLoading] = useState(true);

    const { userAuth: { username } } = useContext(UserContext);

    const {
        personal_info: { fullname, username: profile_username, profile_img, bio },
        account_info: { total_posts, total_reads },
        social_links,
        joinedAt
    } = profile;

    const fetchUserProfile = async () => {
        try {
            const { data } = await axios.get(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/get-profile/" + profileId
            );

            if (data.data) {
                setProfile(data.data);
            }
            setLoading(false);
        } catch (err) {
            console.log(err);
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchUserProfile();
    }, [profileId]);

    return (
        <AnimationWrapper>
            {loading ? (
                <Loader />
            ) : profile_username.length ? (
                <section className="profile-page-new">
                    <div className="profile-card-container">
                        {/* Profile Card */}
                        <div className="profile-card">
                            <div className="profile-card-header">
                                <img src={profile_img} alt={fullname} className="profile-card-avatar" />
                            </div>
                            
                            <div className="profile-card-body">
                                <h1 className="profile-card-name">{fullname}</h1>
                                <p className="profile-card-username">@{profile_username}</p>
                                
                                {bio && (
                                    <p className="profile-card-bio">{bio}</p>
                                )}

                                {/* Stats */}
                                <div className="profile-card-stats">
                                    <div className="profile-card-stat">
                                        <span className="stat-number">{total_posts}</span>
                                        <span className="stat-label">Posts</span>
                                    </div>
                                    <div className="profile-card-stat">
                                        <span className="stat-number">{total_reads}</span>
                                        <span className="stat-label">Reads</span>
                                    </div>
                                </div>

                                {/* Social Links */}
                                {Object.keys(social_links).some(key => social_links[key]) && (
                                    <div className="profile-card-social">
                                        {social_links.website && (
                                            <a href={social_links.website} target="_blank" rel="noreferrer" className="social-link">
                                                <i className="fi fi-rr-globe"></i>
                                            </a>
                                        )}
                                        {social_links.twitter && (
                                            <a href={`https://twitter.com/${social_links.twitter}`} target="_blank" rel="noreferrer" className="social-link">
                                                <i className="fi fi-brands-twitter-alt"></i>
                                            </a>
                                        )}
                                        {social_links.github && (
                                            <a href={`https://github.com/${social_links.github}`} target="_blank" rel="noreferrer" className="social-link">
                                                <i className="fi fi-brands-github"></i>
                                            </a>
                                        )}
                                        {social_links.instagram && (
                                            <a href={`https://instagram.com/${social_links.instagram}`} target="_blank" rel="noreferrer" className="social-link">
                                                <i className="fi fi-brands-instagram"></i>
                                            </a>
                                        )}
                                        {social_links.youtube && (
                                            <a href={`https://youtube.com/@${social_links.youtube}`} target="_blank" rel="noreferrer" className="social-link">
                                                <i className="fi fi-brands-youtube"></i>
                                            </a>
                                        )}
                                        {social_links.facebook && (
                                            <a href={`https://facebook.com/${social_links.facebook}`} target="_blank" rel="noreferrer" className="social-link">
                                                <i className="fi fi-brands-facebook"></i>
                                            </a>
                                        )}
                                    </div>
                                )}

                                <p className="profile-card-joined">
                                    <i className="fi fi-rr-calendar"></i>
                                    Joined {getFullDay(joinedAt)}
                                </p>

                                {/* Action Buttons */}
                                <div className="profile-card-actions">
                                    {profile_username === username ? (
                                        <>
                                            <Link to="/settings/edit-profile" className="profile-action-btn primary">
                                                <i className="fi fi-rr-edit"></i>
                                                Edit Profile
                                            </Link>
                                            <Link to="/dashboard/blogs" className="profile-action-btn secondary">
                                                <i className="fi fi-rr-chart-pie-alt"></i>
                                                Dashboard
                                            </Link>
                                        </>
                                    ) : (
                                        <button className="profile-action-btn primary">
                                            <i className="fi fi-rr-user-add"></i>
                                            Follow
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            ) : (
                <div className="not-found-page">
                    <h1>User not found</h1>
                    <Link to="/" className="not-found-btn">Go Home</Link>
                </div>
            )}
        </AnimationWrapper>
    );
};

export default ProfilePage;