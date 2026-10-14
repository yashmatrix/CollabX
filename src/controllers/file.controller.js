import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { File } from '../models/file.model.js';
import { Project } from '../models/project.model.js';

const buildPath = (parentPath, filename) => {
    if (!parentPath) return `/${filename}`;
    if (parentPath === '/') return `/${filename}`;
    return `${parentPath}/${filename}`;
};

const updateDescendantPaths = async (projectId, oldPathPrefix, newPathPrefix) => {
    const descendants = await File.find({
        project: projectId,
        path: { $regex: `^${oldPathPrefix}/` }
    });

    if (descendants.length === 0) return;

    const bulkOps = descendants.map((file) => {
        const newPath = file.path.replace(new RegExp(`^${oldPathPrefix}/`), `${newPathPrefix}/`);
        return {
            updateOne: {
                filter: { _id: file._id },
                update: { $set: { path: newPath } }
            }
        };
    });

    await File.bulkWrite(bulkOps);
};

const createFile = asyncHandler(async (req, res) => {
    const { projectId, parentId, filename, type = 'file' } = req.body;

    if (!projectId || !filename) {
        throw new ApiError(400, 'Project ID and filename are required');
    }

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    const role = await project.getRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
        throw new ApiError(403, 'You do not have permission to create files in this project');
    }

    let parentPath = null;
    if (parentId) {
        const parent = await File.findById(parentId);
        if (!parent || parent.project.toString() !== projectId.toString()) {
            throw new ApiError(404, 'Parent folder not found or belongs to another project');
        }
        if (parent.type !== 'folder') {
            throw new ApiError(400, 'Parent must be a folder');
        }
        parentPath = parent.path;
    }

    const path = buildPath(parentPath, filename);

    const file = await File.create({
        project: projectId,
        parent: parentId || null,
        type,
        filename,
        path
    });

    return res.status(201).json(new ApiResponse(201, file, 'File created successfully'));
});

const renameFile = asyncHandler(async (req, res) => {
    const { fileId } = req.params;
    const { filename } = req.body;

    if (!filename) {
        throw new ApiError(400, 'New filename is required');
    }

    const file = await File.findById(fileId).populate('project');
    if (!file) {
        throw new ApiError(404, 'File not found');
    }

    const project = file.project;
    const role = await project.getRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
        throw new ApiError(403, 'You do not have permission to rename this file');
    }

    const oldPath = file.path;
    const pathParts = oldPath.split('/');
    pathParts.pop();
    const parentPath = pathParts.join('/') || null;
    
    const newPath = buildPath(parentPath, filename);

    file.filename = filename;
    file.path = newPath;
    await file.save();

    if (file.type === 'folder') {
        await updateDescendantPaths(project._id, oldPath, newPath);
    }

    return res.status(200).json(new ApiResponse(200, file, 'File renamed successfully'));
});

const deleteFile = asyncHandler(async (req, res) => {
    const { fileId } = req.params;

    const file = await File.findById(fileId).populate('project');
    if (!file) {
        throw new ApiError(404, 'File not found');
    }

    const role = await file.project.getRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
        throw new ApiError(403, 'You do not have permission to delete this file');
    }

    if (file.type === 'folder') {
        await File.deleteMany({
            project: file.project._id,
            path: { $regex: `^${file.path}/` }
        });
    }

    await File.findByIdAndDelete(fileId);

    return res.status(200).json(new ApiResponse(200, null, 'File deleted successfully'));
});

const moveFile = asyncHandler(async (req, res) => {
    const { fileId } = req.params;
    const { newParentId } = req.body; // null means move to root

    const file = await File.findById(fileId).populate('project');
    if (!file) {
        throw new ApiError(404, 'File not found');
    }

    const project = file.project;
    const role = await project.getRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
        throw new ApiError(403, 'You do not have permission to move this file');
    }

    let parentPath = null;
    if (newParentId) {
        const newParent = await File.findById(newParentId);
        if (!newParent || newParent.project.toString() !== project._id.toString()) {
            throw new ApiError(404, 'New parent folder not found or belongs to another project');
        }
        if (newParent.type !== 'folder') {
            throw new ApiError(400, 'New parent must be a folder');
        }
        
        // Prevent moving folder into itself or its own descendant
        if (file.type === 'folder' && newParent.path.startsWith(file.path)) {
             throw new ApiError(400, 'Cannot move a folder into itself or its descendants');
        }
        parentPath = newParent.path;
    }

    const oldPath = file.path;
    const newPath = buildPath(parentPath, file.filename);

    file.parent = newParentId || null;
    file.path = newPath;
    await file.save();

    if (file.type === 'folder') {
        await updateDescendantPaths(project._id, oldPath, newPath);
    }

    return res.status(200).json(new ApiResponse(200, file, 'File moved successfully'));
});

const getFileTree = asyncHandler(async (req, res) => {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
        throw new ApiError(404, 'Project not found');
    }

    const role = await project.getRole(req.user._id);
    if (!role) {
        throw new ApiError(403, 'You do not have permission to access this project');
    }

    const files = await File.find({ project: projectId })
        .select('_id filename type parent path')
        .sort('path');

    return res.status(200).json(new ApiResponse(200, files, 'File tree fetched successfully'));
});

const getFileContent = asyncHandler(async (req, res) => {
    const { fileId } = req.params;

    const file = await File.findById(fileId).populate('project');
    if (!file) {
        throw new ApiError(404, 'File not found');
    }

    const role = await file.project.getRole(req.user._id);
    if (!role) {
        throw new ApiError(403, 'You do not have permission to access this file');
    }

    const data = {
        _id: file._id,
        filename: file.filename,
        content: file.content,
        path: file.path
    };

    return res.status(200).json(new ApiResponse(200, data, 'File content fetched successfully'));
});

const saveFileContent = asyncHandler(async (req, res) => {
    const { fileId } = req.params;
    const { content } = req.body;

    const file = await File.findById(fileId).populate('project');
    if (!file) {
        throw new ApiError(404, 'File not found');
    }

    const role = await file.project.getRole(req.user._id);
    if (role !== 'owner' && role !== 'editor') {
        throw new ApiError(403, 'You do not have permission to edit this file');
    }

    file.content = content || '';
    await file.save();

    return res.status(200).json(new ApiResponse(200, file, 'File content saved successfully'));
});

export {
    createFile,
    renameFile,
    deleteFile,
    moveFile,
    getFileTree,
    getFileContent,
    saveFileContent
};
