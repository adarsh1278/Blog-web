import { useContext, useState, useEffect } from "react";
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { UserContext } from "../App";
import UserNavigationPanel from "./user-navigation.component";
import Footer from "./footer.component";

const Navbar = () => {
    const [searchBoxVisibility, setSearchBoxVisibility] = useState(false);
    const [userNavPanel, setUserNavPanel] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();

    const { userAuth, userAuth: { access_token, profile_img } } = useContext(UserContext);

    const handleUserNavPanel = () => {
        setUserNavPanel(currentVal => !currentVal);
    }

    const handleBlur = () => {
        setTimeout(() => {
            setUserNavPanel(false);
        }, 200);
    }

    const handleSearch = (e) => {
        const query = e.target.value;
        setSearchQuery(query);

        if (e.keyCode === 13 && query.length) {
            navigate(`/search/${query}`);
            setSearchBoxVisibility(false);
            setSearchQuery("");
        }
    }

    const handleSearchClick = () => {
        if (searchQuery.length) {
            navigate(`/search/${searchQuery}`);
            setSearchBoxVisibility(false);
            setSearchQuery("");
        }
    }

    return (
        <>
            <nav className="navbar">
                <Link to="/" className="flex items-center gap-2 flex-none">
                    <span className="text-2xl">🧀</span>
                    <span className="brand-name">CheeseTalk</span>
                </Link>

                {/* Desktop Search - Always Visible */}
                <div className="search-box-desktop">
                    <i className="fi fi-rr-search search-icon"></i>
                    <input
                        type="text"
                        placeholder="Search articles..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                    />
                    {searchQuery && (
                        <button
                            className="search-clear-btn"
                            onClick={() => setSearchQuery("")}
                        >
                            <i className="fi fi-rr-cross-small"></i>
                        </button>
                    )}
                </div>

                {/* Mobile Search - Toggle */}
                <div className={"search-box-mobile " + (searchBoxVisibility ? "show" : "")}>
                    <i className="fi fi-rr-search search-icon"></i>
                    <input
                        type="text"
                        placeholder="Search articles..."
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                        autoFocus={searchBoxVisibility}
                    />
                    <button
                        className="search-close-btn"
                        onClick={() => {
                            setSearchBoxVisibility(false);
                            setSearchQuery("");
                        }}
                    >
                        <i className="fi fi-rr-cross"></i>
                    </button>
                </div>

                <div className="flex items-center gap-3 md:gap-5 ml-auto">
                    <button className="md:hidden nav-icon-btn"
                        onClick={() => setSearchBoxVisibility(true)}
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
                                <Link to="/dashboard/notifications">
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
            <Footer />
        </>
    )
}
export default Navbar;