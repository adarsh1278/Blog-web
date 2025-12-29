import User from "../Schema/User.js";
import bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import jwt from 'jsonwebtoken';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { getAuth } from "firebase-admin/auth";

let emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/; // regex for email
let passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{6,20}$/; // regex for password

export const formatDatatoSend = (user) => {
    const access_token = jwt.sign({ id: user._id }, process.env.SECRET_ACCESS_KEY)

    return {
        access_token,
        profile_img: user.personal_info.profile_img,
        username: user.personal_info.username,
        fullname: user.personal_info.fullname
    }
}

export const generateUsername = async (email) => {
    let username = email.split("@")[0];

    let isUsernameNotUnique = await User.exists({ "personal_info.username": username }).then((result) => result)

    isUsernameNotUnique ? username += nanoid().substring(0, 5) : "";

    return username;
}

// @desc    Register a new user
// @route   POST /api/signup
// @access  Public
export const signup = asyncHandler(async (req, res) => {
    const { fullname, email, password } = req.body;

    if (!fullname || fullname.length < 3) {
        throw new ApiError(403, "Fullname must be at least 3 letters long");
    }
    if (!email || !email.length) {
        throw new ApiError(403, "Enter Email");
    }
    if (!emailRegex.test(email)) {
        throw new ApiError(403, "Email is invalid");
    }
    if (!password || !passwordRegex.test(password)) {
        throw new ApiError(403, "Password should be 6 to 20 characters long with a numeric, 1 lowercase and 1 uppercase letters");
    }

    const hashed_password = await bcrypt.hash(password, 10);
    const username = await generateUsername(email);

    const user = new User({
        personal_info: { fullname, email, password: hashed_password, username }
    });

    const savedUser = await user.save();

    return res.status(200).json(formatDatatoSend(savedUser));
});

// @desc    Login user
// @route   POST /api/signin
// @access  Public
export const signin = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ "personal_info.email": email });

    if (!user) {
        throw new ApiError(403, "Email not found");
    }

    if (user.google_auth) {
        throw new ApiError(403, "Account was created using google. Try logging in with google.");
    }

    const isMatch = await bcrypt.compare(password, user.personal_info.password);

    if (!isMatch) {
        throw new ApiError(403, "Incorrect password");
    }

    return res.status(200).json(formatDatatoSend(user));
});

// @desc    Google OAuth login/signup
// @route   POST /api/google-auth
// @access  Public
export const googleAuth = asyncHandler(async (req, res) => {
    const { access_token } = req.body;

    const decodedUser = await getAuth().verifyIdToken(access_token);
    
    let { email, name, picture } = decodedUser;
    picture = picture.replace("s96-c", "s384-c");

    let user = await User.findOne({ "personal_info.email": email })
        .select("personal_info.fullname personal_info.username personal_info.profile_img google_auth");

    if (user) {
        // Login
        if (!user.google_auth) {
            throw new ApiError(403, "This email was signed up without google. Please log in with password to access the account");
        }
    } else {
        // Sign up
        const username = await generateUsername(email);

        user = new User({
            personal_info: { fullname: name, email, profile_img: picture, username },
            google_auth: true
        });

        await user.save();
    }

    return res.status(200).json(formatDatatoSend(user));
});

// @desc    Update user profile
// @route   POST /api/update-profile
// @access  Private
export const updateProfile = asyncHandler(async (req, res) => {
    const { username, bio, social_links, profile_img } = req.body;

    if (username.length < 3) {
        throw new ApiError(403, "Username must be at least 3 characters");
    }

    if (bio && bio.length > 200) {
        throw new ApiError(403, "Bio must be under 200 characters");
    }

    const socialLinksArr = Object.keys(social_links || {});
    for (let i = 0; i < socialLinksArr.length; i++) {
        if (social_links[socialLinksArr[i]].length) {
            const hostname = new URL(social_links[socialLinksArr[i]]).hostname;
            if (!hostname.includes(socialLinksArr[i]) && socialLinksArr[i] !== "website") {
                throw new ApiError(403, `${socialLinksArr[i]} link is invalid`);
            }
        }
    }

    const updateObj = {
        "personal_info.username": username,
        "personal_info.bio": bio,
        social_links
    };

    if (profile_img) {
        updateObj["personal_info.profile_img"] = profile_img;
    }

    const user = await User.findOneAndUpdate(
        { _id: req.user },
        updateObj,
        { runValidators: true, new: true }
    );

    return res.status(200).json(
        new ApiResponse(200, { username: user.personal_info.username }, "Profile updated successfully")
    );
});

// @desc    Change password
// @route   POST /api/change-password
// @access  Private
export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!passwordRegex.test(newPassword)) {
        throw new ApiError(403, "Password should be 6 to 20 characters long with a numeric, 1 lowercase and 1 uppercase letters");
    }

    const user = await User.findOne({ _id: req.user });

    if (user.google_auth) {
        throw new ApiError(403, "You can't change password because you logged in through Google");
    }

    const isMatch = await bcrypt.compare(currentPassword, user.personal_info.password);

    if (!isMatch) {
        throw new ApiError(403, "Current password is incorrect");
    }

    const hashed_password = await bcrypt.hash(newPassword, 10);

    await User.findOneAndUpdate(
        { _id: req.user },
        { "personal_info.password": hashed_password }
    );

    return res.status(200).json(
        new ApiResponse(200, null, "Password changed successfully")
    );
});