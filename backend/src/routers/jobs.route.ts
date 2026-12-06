import express, { type RequestHandler, type Router } from "express";
import { jobsController } from "../controllers/jobs.controller";
import { authenticateToken, requireRole } from "../middleware/auth.middleware";

const jobsRouter: Router = express.Router();

const adminOnly = [
  authenticateToken as RequestHandler,
  requireRole(["admin"]) as RequestHandler,
];

jobsRouter.get("/", jobsController.getAll);
jobsRouter.get("/:jobId", jobsController.getOne);
jobsRouter.post("/", adminOnly, jobsController.createJob);
jobsRouter.put("/:jobId", adminOnly, jobsController.updateJob);
jobsRouter.delete("/:jobId", adminOnly, jobsController.deleteJob);

export default jobsRouter;
