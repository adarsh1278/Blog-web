import { useContext } from "react";
import AnimationWrapper from "../common/page-animation";
import { Link } from "react-router-dom";
import { UserContext } from "../App";
import { removeFromSession } from "../common/session";

const UserNavigationPanel = () => {

    const { userAuth: { username }, setUserAuth } = useContext(UserContext);

    const signOutUser = () => {
        console.log("hi")
        removeFromSession("user");
        setUserAuth({ access_token: null })
    }

    return (
        <AnimationWrapper
            className="absolute right-0 z-50"
            transition={{ duration: 0.2 }}
        >
            <div className="user-nav-dropdown">
                {/* User Info Header */}
                <div className="user-nav-header">
                    <div className="user-nav-avatar">
                        {username?.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-nav-info">
                        <p className="user-nav-name">@{username}</p>
                        <p className="user-nav-label">Writer</p>
                    </div>
                </div>

                <div className="user-nav-divider"></div>

                {/* Write - Mobile Only */}
                <Link to="/editor" className="user-nav-item md:hidden">
                    <i className="fi fi-rr-edit"></i>
                    <span>Write a story</span>
                </Link>

                {/* Navigation Links */}
                <Link to={`/user/${username}`} className="user-nav-item">
                    <i className="fi fi-rr-user"></i>
                    <span>Profile</span>
                </Link>

                <Link to="/dashboard/blogs" className="user-nav-item">
                    <i className="fi fi-rr-chart-pie-alt"></i>
                    <span>Dashboard</span>
                </Link>

                <Link to="/settings/edit-profile" className="user-nav-item">
                    <i className="fi fi-rr-settings"></i>
                    <span>Settings</span>
                </Link>

                <div className="user-nav-divider"></div>

                {/* Sign Out */}
                <button className="user-nav-signout" onClick={signOutUser}>
                    <i className="fi fi-rr-sign-out-alt"></i>
                    <span>Sign Out</span>
                </button>
            </div>
        </AnimationWrapper>
    )
}

export default UserNavigationPanel;
