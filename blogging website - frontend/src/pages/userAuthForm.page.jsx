import { useContext, useRef } from "react";
import InputBox from "../components/input.component";
import googleIcon from "../imgs/google.png";
import { Link, Navigate } from "react-router-dom";
import AnimationWrapper from "../common/page-animation";
import { toast } from "react-hot-toast";
import axios from "axios";
import { UserContext } from "../App";
import { storeInSession } from "../common/session";
import { authWithGoogle } from "../common/firebase";

const UserAuthForm = ({ type }) => {

    const authForm = useRef();

    let { userAuth: { access_token }, setUserAuth } = useContext(UserContext)

    const userAuthThroughServer = (serverRoute, formData) => {
        axios.post(import.meta.env.VITE_SERVER_DOMAIN + serverRoute, formData)
            .then(({ data }) => {
                storeInSession("user", JSON.stringify(data))
                setUserAuth(data)
            })
            .catch(({ response }) => {
                toast.error(response.data.error)
            })
    }

    const handleGoogleAuth = (e) => {
        e.preventDefault();

        authWithGoogle().then(user => {
            if (user) {
                let serverRoute = "/api/google-auth";
                let formData = {
                    access_token: user.accessToken
                }

                userAuthThroughServer(serverRoute, formData)
            }
        })
            .catch(err => {
                toast.error('trouble login with google');
                return console.log(err)
            })
    }

    if (access_token) {
        return <Navigate to="/" />
    }

    const handleSubmit = (e) => {
        e.preventDefault();

        let serverRoute = type == "sign-in" ? "/api/signin" : "/api/signup";

        let emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/; // regex for email
        let passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,20}$/; // regex for password

        let form = new FormData(authForm.current);
        let formData = {};

        for (let [key, value] of form.entries()) {
            formData[key] = value;
        }

        let { fullname, email, password } = formData;

        if (fullname) {
            if (fullname.length < 3) {
                return toast.error("Fullname must be at least 3 letters long")
            }
        }
        if (!email.length) {
            return toast.error("Enter Email")
        }
        if (!emailRegex.test(email)) {
            return toast.error("Email is invalid")
        }
        if (!passwordRegex.test(password)) {
            return toast.error("Password should be 6 to 20 characters long with a numeric, 1 lowercase and 1 uppercase letters")
        }

        userAuthThroughServer(serverRoute, formData);
    }

    return (
        <AnimationWrapper keyValue={type}>
            <section className="auth-section">
                <div className="auth-container">

                    {/* Left Side - Branding */}
                    <div className="auth-branding">
                        <div className="auth-brand-content">
                            <div className="auth-brand-logo">
                                <span className="text-5xl">🧀</span>
                            </div>
                            <h2 className="auth-brand-title">CheeseTalk</h2>
                            <p className="auth-brand-tagline">Share your stories with the world</p>
                            <div className="auth-brand-features">
                                <div className="auth-feature">
                                    <i className="fi fi-rr-edit"></i>
                                    <span>Write beautiful blogs</span>
                                </div>
                                <div className="auth-feature">
                                    <i className="fi fi-rr-users"></i>
                                    <span>Connect with readers</span>
                                </div>
                                <div className="auth-feature">
                                    <i className="fi fi-rr-heart"></i>
                                    <span>Build your audience</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Form */}
                    <div className="auth-form-wrapper">
                        <form ref={authForm} className="auth-form">
                            <h1 className="auth-title">
                                {type == "sign-in" ? "Welcome back" : "Create account"}
                            </h1>
                            <p className="auth-subtitle">
                                {type == "sign-in"
                                    ? "Sign in to continue your journey"
                                    : "Start your blogging journey today"}
                            </p>

                            {
                                type != "sign-in" ?
                                    <InputBox
                                        name="fullname"
                                        type="text"
                                        placeholder="Full Name"
                                        icon="fi-rr-user"
                                    />
                                    : ""
                            }

                            <InputBox
                                name="email"
                                type="email"
                                placeholder="Email"
                                icon="fi-rr-envelope"
                            />

                            <InputBox
                                name="password"
                                type="password"
                                placeholder="Password"
                                icon="fi-rr-key"
                            />

                            <button
                                className="auth-submit-btn"
                                type="submit"
                                onClick={handleSubmit}
                            >
                                {type == "sign-in" ? "Sign In" : "Create Account"}
                            </button>

                            <div className="auth-divider">
                                <span>or continue with</span>
                            </div>

                            <button className="auth-google-btn" onClick={handleGoogleAuth}>
                                <img src={googleIcon} className="w-5" alt="Google" />
                                <span>Google</span>
                            </button>

                            {
                                type == "sign-in" ?
                                    <p className="auth-switch">
                                        Don't have an account?
                                        <Link to="/signup" className="auth-switch-link">
                                            Sign up
                                        </Link>
                                    </p>
                                    :
                                    <p className="auth-switch">
                                        Already have an account?
                                        <Link to="/signin" className="auth-switch-link">
                                            Sign in
                                        </Link>
                                    </p>
                            }

                        </form>
                    </div>
                </div>
            </section>
        </AnimationWrapper>
    )
}

export default UserAuthForm;
