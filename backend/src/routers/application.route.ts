import express, { type RequestHandler, type Router } from "express";
import { applicationController } from "../controllers/application.controller";
import { authenticateToken } from "../middleware/auth.middleware";

const applicationRouter: Router = express.Router();

const auth = authenticateToken as RequestHandler;

applicationRouter.get("/", applicationController.getAll);
applicationRouter.get("/:id", applicationController.getById);
applicationRouter.get("/job/:jobId", applicationController.getByJobId);
applicationRouter.get("/talent/:talentId", applicationController.getByTalentId);
applicationRouter.post("/", auth, applicationController.create);
applicationRouter.put("/:id/status", auth, applicationController.updateStatus);
applicationRouter.delete("/:id", auth, applicationController.delete);

export default applicationRouter;
