import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import {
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
} from "../controllers/project.controller.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// ─── Project CRUD ─────────────────────────────────────────────────────────────

// POST   /api/projects          — create a new project
router.post("/", createProject);

// GET    /api/projects          — list current user's projects
router.get("/", getUserProjects);

// GET    /api/projects/:projectId — get single project
router.get("/:projectId", getProjectById);

// PATCH  /api/projects/:projectId — rename / update settings
router.patch("/:projectId", updateProject);

// DELETE /api/projects/:projectId — delete project + its files
router.delete("/:projectId", deleteProject);

// ─── Share link ───────────────────────────────────────────────────────────────

// POST   /api/projects/:projectId/share/regenerate — regenerate share token
router.post("/:projectId/share/regenerate", regenerateShareLink);

// POST   /api/projects/join/:shareToken — join project via share link
router.post("/join/:shareToken", joinViaShareLink);

// ─── Collaborators ────────────────────────────────────────────────────────────

// POST   /api/projects/:projectId/collaborators         — add collaborator by userId
router.post("/:projectId/collaborators", addCollaborator);

// DELETE /api/projects/:projectId/collaborators/:userId — remove collaborator
router.delete("/:projectId/collaborators/:userId", removeCollaborator);

// POST   /api/projects/:projectId/collaborators/invite  — invite by email
router.post("/:projectId/collaborators/invite", inviteByEmail);

export default router;
