import { useContext, useState } from "react";
import { Link, Outlet } from 'react-router-dom';
import { UserContext } from "../App";
import UserNavigationPanel from "./user-navigation.component";

const Navbar = () => {

    const [searchBoxVisibility, setSearchBoxVisibility] = useState(false)
    const [userNavPanel, setUserNavPanel] = useState(false);

    const { userAuth, userAuth: { access_token, profile_img } } = useContext(UserContext);

    const handleUserNavPanel = () => {
        setUserNavPanel(currentVal => !currentVal);
    }

    const handleBlur = () => {
        setTimeout(() => {
            setUserNavPanel(false);
        }, 200);
    }

    return (
        <>
            <nav className="navbar">
                <Link to="/" className="flex items-center gap-2 flex-none">
                    <span className="text-2xl">🧀</span>
                    <span className="brand-name">CheeseTalk</span>
                </Link>

                <div className={"search-container " + (searchBoxVisibility ? "show" : "hide")}>
                    <input
                        type="text"
                        placeholder="Search articles..."
                        className="search-input"
                    />
                    <i className="fi fi-rr-search search-icon"></i>
                </div>

                <div className="flex items-center gap-3 md:gap-5 ml-auto">
                    <button className="md:hidden nav-icon-btn"
                        onClick={() => setSearchBoxVisibility(currentVal => !currentVal)}
                    >
                        <i className="fi fi-rr-search text-lg"></i>
                    </button>

                    <Link to="/editor" className="write-btn">
                        <i className="fi fi-rr-edit"></i>
                        <span className="hidden md:inline">Write</span>
                    </Link>

                    {
                        access_token ?
                            <>
                                <Link to="/dashboard/notification">
                                    <button className="nav-icon-btn relative">
                                        <i className="fi fi-rr-bell text-lg"></i>
                                    </button>
                                </Link>

                                <div className="relative" onClick={handleUserNavPanel} onBlur={handleBlur}>
                                    <button className="w-10 h-10 rounded-xl overflow-hidden ring-2 ring-transparent hover:ring-[#FFB800]/50 transition-all">
                                        <img src={profile_img} className="w-full h-full object-cover" />
                                    </button>

                                    {
                                        userNavPanel ? <UserNavigationPanel /> : ""
                                    }

                                </div>
                            </>
                            :
                            <>
                                <Link className="nav-signin-btn" to="/signin">
                                    Sign In
                                </Link>
                                <Link className="nav-signup-btn hidden md:block" to="/signup">
                                    Sign Up
                                </Link>
                            </>
                    }

                </div>
            </nav>
            <Outlet />
        </>
    )
}
export default Navbar;