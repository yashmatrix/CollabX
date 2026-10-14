import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { Project, ROLES } from '../models/project.model.js';
import { User } from '../models/user.model.js';
import { File } from '../models/file.model.js';
import { nanoid } from 'nanoid';

const generateShareSlug = (title) => {
    let slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/^-+|-+$/g, '');
    return `${slug}-${nanoid(6)}`;
};

const createProject = asyncHandler(async (req, res) => {
    const { projectName } = req.body;
    if (!projectName || projectName.trim() === '') {
        throw new ApiError(400, 'Project name is required');
    }

    const shareSlug = generateShareSlug(projectName);

    const project = await Project.create({
        owner: req.user._id,
        title: projectName,
        shareSlug
    });

    await project.populate('owner', 'username displayName avatar email');

    return res.status(201).json(new ApiResponse(201, project, 'Project created successfully'));
});

const getUserProjects = asyncHandler(async (req, res) => {
    const projects = await Project.find({
        $or: [
            { owner: req.user._id },
            { 'collaborators.user': req.user._id }
        ]
    })
    .populate('owner', 'username displayName avatar')
    .populate('collaborators.user', 'username displayName avatar');

    return res.status(200).json(new ApiResponse(200, projects, 'Projects fetched successfully'));
});

const getProjectById = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const project = await Project.findById(projectId)
        .populate('owner', 'username displayName avatar email')
        .populate('collaborators.user', 'username displayName avatar email');

    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    const role = project.getRole(req.user._id);
    if (!role) {
        throw new ApiError(403, 'You do not have access to this project');
    }

    return res.status(200).json(new ApiResponse(200, { project, role }, 'Project fetched successfully'));
});

const updateProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { title, shareEnabled, shareRole } = req.body;

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    if (String(project.owner) !== String(req.user._id)) {
        throw new ApiError(403, 'Only the owner can update the project');
    }

    if (title !== undefined) {
        project.title = title;
        project.shareSlug = generateShareSlug(title);
    }
    if (shareEnabled !== undefined) {
        project.shareEnabled = shareEnabled;
    }
    if (shareRole !== undefined) {
        project.shareRole = shareRole;
    }

    await project.save();

    return res.status(200).json(new ApiResponse(200, project, 'Project updated successfully'));
});

const deleteProject = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    if (String(project.owner) !== String(req.user._id)) {
        throw new ApiError(403, 'Only the owner can delete the project');
    }

    await File.deleteMany({ project: projectId });
    await project.deleteOne();

    return res.status(200).json(new ApiResponse(200, null, 'Project deleted successfully'));
});

const regenerateShareLink = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    if (String(project.owner) !== String(req.user._id)) {
        throw new ApiError(403, 'Only the owner can regenerate the share link');
    }

    await project.regenerateToken();

    return res.status(200).json(new ApiResponse(200, { shareToken: project.shareToken, shareSlug: project.shareSlug }, 'Share link regenerated successfully'));
});

const addCollaborator = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { userId, role } = req.body;

    if (!ROLES.includes(role)) {
        throw new ApiError(400, 'Invalid role');
    }

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    if (String(project.owner) !== String(req.user._id)) {
        throw new ApiError(403, 'Only the owner can add collaborators');
    }

    if (String(project.owner) === String(userId)) {
        throw new ApiError(400, 'Owner cannot be added as a collaborator');
    }

    const collabIndex = project.collaborators.findIndex(c => String(c.user) === String(userId));
    if (collabIndex > -1) {
        project.collaborators[collabIndex].role = role;
    } else {
        project.collaborators.push({ user: userId, role });
    }

    await project.save();
    return res.status(200).json(new ApiResponse(200, project, 'Collaborator added/updated successfully'));
});

const removeCollaborator = asyncHandler(async (req, res) => {
    const { projectId, userId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    if (String(project.owner) !== String(req.user._id)) {
        throw new ApiError(403, 'Only the owner can remove collaborators');
    }

    project.collaborators = project.collaborators.filter(c => String(c.user) !== String(userId));
    await project.save();

    return res.status(200).json(new ApiResponse(200, project, 'Collaborator removed successfully'));
});

const inviteByEmail = asyncHandler(async (req, res) => {
    const { projectId } = req.params;
    const { email, role } = req.body;

    if (!ROLES.includes(role)) {
        throw new ApiError(400, 'Invalid role');
    }
    if (!email) {
        throw new ApiError(400, 'Email is required');
    }

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    if (String(project.owner) !== String(req.user._id)) {
        throw new ApiError(403, 'Only the owner can invite collaborators');
    }

    const userToInvite = await User.findOne({ email });

    if (userToInvite) {
        if (String(project.owner) === String(userToInvite._id)) {
            throw new ApiError(400, 'Cannot invite the owner');
        }

        const collabIndex = project.collaborators.findIndex(c => String(c.user) === String(userToInvite._id));
        if (collabIndex > -1) {
            project.collaborators[collabIndex].role = role;
        } else {
            project.collaborators.push({ user: userToInvite._id, role });
        }
        await project.save();

        return res.status(200).json(new ApiResponse(200, {
            added: true,
            user: {
                _id: userToInvite._id,
                username: userToInvite.username,
                displayName: userToInvite.displayName,
                avatar: userToInvite.avatar
            }
        }, 'User added as collaborator'));
    } else {
        return res.status(200).json(new ApiResponse(200, {
            added: false,
            shareLink: `${process.env.CLIENT_URL || ''}/join/${project.shareSlug}?token=${project.shareToken}`,
            message: 'User not registered. Share this link with them.'
        }, 'User not found, returning share link'));
    }
});

const joinViaShareLink = asyncHandler(async (req, res) => {
    const { shareToken } = req.params;

    const project = await Project.findOne({ shareToken, shareEnabled: true });
    if (!project) {
        throw new ApiError(404, 'Invalid or disabled share link');
    }

    if (String(project.owner) === String(req.user._id)) {
        return res.status(200).json(new ApiResponse(200, null, 'You are already the owner of this project'));
    }

    const isCollaborator = project.collaborators.some(c => String(c.user) === String(req.user._id));
    if (isCollaborator) {
        return res.status(200).json(new ApiResponse(200, null, 'You are already a collaborator in this project'));
    }

    project.collaborators.push({ user: req.user._id, role: project.shareRole });
    await project.save();

    return res.status(200).json(new ApiResponse(200, project, 'Successfully joined the project'));
});

export {
    createProject,
    getUserProjects,
    getProjectById,
    updateProject,
    deleteProject,
    regenerateShareLink,
    addCollaborator,
    removeCollaborator,
    inviteByEmail,
    joinViaShareLink
};