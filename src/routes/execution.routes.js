import { Router } from "express";
import { requireAuth } from "../middlewares/requireAuth.js";
import { runCode, killExecution } from "../controllers/execution.controller.js";

const router = Router();

// All routes require authentication
router.use(requireAuth);

// POST /api/execute/run  — submit code for execution
router.post("/run", runCode);

// POST /api/execute/kill — cancel a running execution
router.post("/kill", killExecution);

export default router;
