import express, { type RequestHandler, type Router } from "express";
import { emailController } from "../controllers/email.controller";
import { authenticateToken, requireRole } from "../middleware/auth.middleware";

const emailRouter: Router = express.Router();

emailRouter.use(
  authenticateToken as RequestHandler,
  requireRole(["admin"]) as RequestHandler,
);

emailRouter.post("/send/:screeningId", emailController.sendScreeningResults);
emailRouter.post("/preview", emailController.previewEmail);

export default emailRouter;
