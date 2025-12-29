import { useContext, useRef } from "react";
import AnimationWrapper from "../common/page-animation";
import InputBox from "../components/input.component";
import toast from "react-hot-toast";
import axios from "axios";
import { UserContext } from "../App";

const ChangePassword = () => {
    const { userAuth: { access_token } } = useContext(UserContext);

    const changePasswordForm = useRef();

    const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,20}$/;

    const handleSubmit = async (e) => {
        e.preventDefault();

        const form = new FormData(changePasswordForm.current);
        const formData = {};

        for (let [key, value] of form.entries()) {
            formData[key] = value;
        }

        const { currentPassword, newPassword, confirmPassword } = formData;

        if (!currentPassword.length || !newPassword.length || !confirmPassword.length) {
            return toast.error("Please fill all fields");
        }

        if (!passwordRegex.test(newPassword)) {
            return toast.error("Password should be 6-20 characters with at least 1 number, 1 lowercase and 1 uppercase letter");
        }

        if (newPassword !== confirmPassword) {
            return toast.error("New passwords do not match");
        }

        const loadingToast = toast.loading("Updating password...");

        try {
            await axios.post(
                import.meta.env.VITE_SERVER_DOMAIN + "/api/change-password",
                { currentPassword, newPassword },
                { headers: { "Authorization": `Bearer ${access_token}` } }
            );

            toast.dismiss(loadingToast);
            toast.success("Password updated successfully!");
            changePasswordForm.current.reset();
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error(err.response?.data?.error || "Failed to update password");
        }
    };

    return (
        <AnimationWrapper>
            <form ref={changePasswordForm} className="change-password-form" onSubmit={handleSubmit}>
                <h1 className="form-title">Change Password</h1>

                <div className="form-content">
                    <div className="form-group">
                        <InputBox
                            name="currentPassword"
                            type="password"
                            placeholder="Current Password"
                            icon="fi-rr-unlock"
                        />
                    </div>

                    <div className="form-group">
                        <InputBox
                            name="newPassword"
                            type="password"
                            placeholder="New Password"
                            icon="fi-rr-lock"
                        />
                    </div>

                    <div className="form-group">
                        <InputBox
                            name="confirmPassword"
                            type="password"
                            placeholder="Confirm New Password"
                            icon="fi-rr-lock"
                        />
                    </div>

                    <button type="submit" className="change-password-btn">
                        Change Password
                    </button>
                </div>
            </form>
        </AnimationWrapper>
    );
};

export default ChangePassword;