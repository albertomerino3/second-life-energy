import { Router } from "express";
import kitComponentWebRouter from "../modules/kit-components/kit-component.web.routes.js";

const router = Router();

router.use("/kit-components", kitComponentWebRouter);

export default router;