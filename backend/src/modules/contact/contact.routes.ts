import { Router } from "express";
import { ContactController } from "./contact.controller.js";
import { bearerAuth } from "../../middlewares/bearer-auth-middleware.js";
import { authorize } from "../rbac/authorize.middleware.js";

const router = Router();

router.use(bearerAuth);

router.post("/", authorize("contact:send"), ContactController.send);

export default router;
