import bcrypt from "bcrypt";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { User } from "../models/user.model.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { Project } from "../models/project.model.js";

const registerUser = asyncHandler(async (req, res, next) => {
    const { username, email, password } = req.body;

    if ([username, email, password].some((field) => !field?.trim())) {
        throw new ApiError(400, "All fields are required");
    }

    if (password.length < 8) {
        throw new ApiError(400, "Password must be at least 8 characters");
    }

    const existedUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existedUser) {
        throw new ApiError(409, "User with that email or username already exists");
    }

    const avatarLocalPath = req.files?.avatar?.[0]?.path;

    const avatar = await uploadOnCloudinary(avatarLocalPath);

    const user = await User.create({
        username: username.toLowerCase(),
        email,
        displayName: username,
        password: await bcrypt.hash(password, 12),
        avatar: avatar?.url || ""
    });

    const createdUser = await User.findById(user._id).select("-password -refreshToken");
    if (!createdUser) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    req.login(createdUser, (err) => {
        if (err) return next(err);
        return res
            .status(201)
            .json(new ApiResponse(201, createdUser, "User registered successfully"));
    });
});

const loginUser = asyncHandler(async (req, res, next) => {
    const { username, email, password } = req.body;

    if (!username && !email) {
        throw new ApiError(400, "Username or email is required");
    }
    if (!password) {
        throw new ApiError(400, "Password is required");
    }

    const user = await User.findOne({ $or: [{ username }, { email }] });
    if (!user || !user.password) {
        throw new ApiError(401, "Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
    }

    req.login(user, (err) => {
        if (err) return next(err);
        const safeUser = { id: user.id, username: user.username, displayName: user.displayName, avatar: user.avatar };
        return res.json(new ApiResponse(200, safeUser, "Logged in successfully"));
    });
});

const logoutUser = asyncHandler(async (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.session.destroy(() => {
            res.clearCookie("connect.sid");
            return res.json(new ApiResponse(200, {}, "Logged out successfully"));
        });
    });
});

const getCurrentUser = asyncHandler(async (req, res) => {
    if (!req.isAuthenticated()) {
        throw new ApiError(401, "Not logged in");
    }
    return res.json(new ApiResponse(200, req.user, "Current user fetched successfully"));
});

const updateAvatar = asyncHandler(async (req, res) => {
    const avatarLocalPath = req.file?.path;
    if (!avatarLocalPath) {
        throw new ApiError(400, "Avatar file is required");
    }

    if (req.user.avatar) {
        await deleteFromCloudinary(req.user.avatar);
    }

    const avatar = await uploadOnCloudinary(avatarLocalPath);
    if (!avatar?.url) {
        throw new ApiError(500, "Error while uploading avatar");
    }

    const user = await User.findByIdAndUpdate(
        req.user._id,
        { $set: { avatar: avatar.url } },
        { new: true }
    ).select("-password -refreshToken");

    return res.json(new ApiResponse(200, user, "Avatar updated successfully"));
});

const changeCurrentPassword = asyncHandler(async(req, res) => {
    const {oldPassword, newPassword} = req.body

    const user = await User.findById(req.user?._id)

    const isPasswordCorrect = await bcrypt.compare(user.password, oldPassword)
    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old Password")
    }

    user.password = password
    await user.save({validateBeforeSave: false})

    return res
        .status(200)
        .json(new ApiResponse(200, {}, "Password changed successfully"))

})


const getUserProjects = asyncHandler(async (req, res) => {
    const projects = await Project.find({
        $or: [
            { owner: req.user._id },
            { "collaborators.user": req.user._id }
        ]
    })
        .populate("owner", "username displayName avatar")
        .populate("collaborators.user", "username displayName avatar")
        .sort({ updatedAt: -1 });

    return res.json(new ApiResponse(200, projects, "User projects fetched successfully"));
});

export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    updateAvatar,
    changeCurrentPassword,
    getUserProjects
};