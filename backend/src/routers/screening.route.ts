import express, { type RequestHandler, type Router } from "express";
import { screeningController } from "../controllers/screening.controller";
import { authenticateToken, requireRole } from "../middleware/auth.middleware";

const screeningRouter: Router = express.Router();

screeningRouter.use(
  authenticateToken as RequestHandler,
  requireRole(["admin"]) as RequestHandler,
);

screeningRouter.get("/", screeningController.getAll);
screeningRouter.get("/job/:jobId", screeningController.getByJobId);
screeningRouter.get("/:screeningId", screeningController.getOne);
screeningRouter.post("/ai/:jobId", screeningController.runAiScreening);
screeningRouter.post("/ai-groq/:jobId", screeningController.runAiScreeningGroq);
screeningRouter.post(
  "/import/umurava",
  screeningController.runAiScreeningFromUmurava,
);
screeningRouter.post(
  "/import/umurava-groq",
  screeningController.runAiScreeningFromUmuravaGroq,
);
screeningRouter.put("/:screeningId", screeningController.updateScreening);
screeningRouter.delete("/:screeningId", screeningController.deleteScreening);
screeningRouter.post(
  "/:screeningId/interview-email",
  screeningController.sendInterviewEmails,
);
screeningRouter.post(
  "/:screeningId/contract-email",
  screeningController.sendContractEmails,
);

export default screeningRouter;
