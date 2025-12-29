import { useContext, useEffect, useRef, useState } from "react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import { UserContext } from "../App";

const SideNav = () => {
    const { userAuth: { access_token, new_notification_available } } = useContext(UserContext);

    const page = location.pathname.split("/")[2];
    const [pageState, setPageState] = useState(page?.replace("-", " ") || "");
    const [showSideNav, setShowSideNav] = useState(false);

    const activeTabLine = useRef();
    const sideBarIconTab = useRef();
    const pageStateTab = useRef();

    const changePageState = (e) => {
        const { offsetWidth, offsetLeft } = e.target;

        activeTabLine.current.style.width = offsetWidth + "px";
        activeTabLine.current.style.left = offsetLeft + "px";

        if (e.target === sideBarIconTab.current) {
            setShowSideNav(true);
        } else {
            setShowSideNav(false);
        }
    };

    useEffect(() => {
        setShowSideNav(false);
        if (pageStateTab.current) {
            pageStateTab.current.click();
        }
    }, [pageState]);

    return access_token === null ? (
        <Navigate to="/signin" />
    ) : (
        <>
            <section className="dashboard-section">
                {/* Mobile Toggle */}
                <div className="dashboard-mobile-toggle">
                    <button
                        ref={sideBarIconTab}
                        className="dashboard-toggle-btn"
                        onClick={changePageState}
                    >
                        <i className="fi fi-rr-bars-staggered"></i>
                    </button>
                    <button
                        ref={pageStateTab}
                        className="dashboard-toggle-btn active"
                        onClick={changePageState}
                    >
                        {pageState}
                    </button>
                    <hr ref={activeTabLine} className="dashboard-toggle-line" />
                </div>

                <div className="dashboard-container">
                    {/* Sidebar */}
                    <div className={`dashboard-sidebar ${showSideNav ? "show" : ""}`}>
                        <h1 className="sidebar-title">Dashboard</h1>

                        <nav className="sidebar-nav">
                            <NavLink
                                to="/dashboard/blogs"
                                onClick={(e) => setPageState(e.target.innerText)}
                                className="sidebar-link"
                            >
                                <i className="fi fi-rr-document"></i>
                                Blogs
                            </NavLink>

                            <NavLink
                                to="/dashboard/notifications"
                                onClick={(e) => setPageState(e.target.innerText)}
                                className="sidebar-link"
                            >
                                <i className="fi fi-rr-bell"></i>
                                Notifications
                                {new_notification_available && (
                                    <span className="notification-dot"></span>
                                )}
                            </NavLink>

                            <NavLink
                                to="/editor"
                                onClick={(e) => setPageState(e.target.innerText)}
                                className="sidebar-link"
                            >
                                <i className="fi fi-rr-file-edit"></i>
                                Write
                            </NavLink>
                        </nav>

                        <div className="sidebar-divider"></div>

                        <h2 className="sidebar-subtitle">Settings</h2>

                        <nav className="sidebar-nav">
                            <NavLink
                                to="/settings/edit-profile"
                                onClick={(e) => setPageState(e.target.innerText)}
                                className="sidebar-link"
                            >
                                <i className="fi fi-rr-user"></i>
                                Edit Profile
                            </NavLink>

                            <NavLink
                                to="/settings/change-password"
                                onClick={(e) => setPageState(e.target.innerText)}
                                className="sidebar-link"
                            >
                                <i className="fi fi-rr-lock"></i>
                                Change Password
                            </NavLink>
                        </nav>
                    </div>

                    {/* Main Content */}
                    <div className="dashboard-content">
                        <Outlet />
                    </div>
                </div>
            </section>
        </>
    );
};

export default SideNav;