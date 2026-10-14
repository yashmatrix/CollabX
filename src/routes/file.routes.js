import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import {
    createFile,
    renameFile,
    deleteFile,
    moveFile,
    getFileTree,
    getFileContent,
    saveFileContent
} from "../controllers/file.controller.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// ─── File tree ────────────────────────────────────────────────────────────────

// GET    /api/files/tree/:projectId — get flat file tree for a project
router.get("/tree/:projectId", getFileTree);

// ─── File CRUD ────────────────────────────────────────────────────────────────

// POST   /api/files              — create file or folder
router.post("/", createFile);

// PATCH  /api/files/:fileId/rename — rename file/folder
router.patch("/:fileId/rename", renameFile);

// PATCH  /api/files/:fileId/move   — move (reparent) file/folder
router.patch("/:fileId/move", moveFile);

// DELETE /api/files/:fileId        — delete file/folder + descendants
router.delete("/:fileId", deleteFile);

// ─── Content ──────────────────────────────────────────────────────────────────

// GET    /api/files/:fileId/content — get file content (initial load before Yjs)
router.get("/:fileId/content", getFileContent);

// PUT    /api/files/:fileId/content — save/persist Yjs doc snapshot
router.put("/:fileId/content", saveFileContent);

export default router;
