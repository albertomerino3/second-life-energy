import { Router } from "express";
import { KitComponentWebController } from "./kit-component.web.controller.js";

const router = Router();

router.get("/", KitComponentWebController.index);

router.get("/:kitId/create", KitComponentWebController.create);

router.post("/", KitComponentWebController.store);

router.get("/:kitId/:componentId", KitComponentWebController.show);

router.get("/:kitId/:componentId/edit", KitComponentWebController.edit);

router.post("/:kitId/:componentId", KitComponentWebController.update);

router.post("/:kitId/:componentId/delete", KitComponentWebController.destroy);

export default router;