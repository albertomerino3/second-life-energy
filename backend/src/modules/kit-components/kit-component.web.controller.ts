import { Request, Response, NextFunction } from "express";
import { KitComponentService } from "./kit-component.service.js";
import { ArticleService } from "../articles/article.service.js";

export class KitComponentWebController {
    static async index(req: Request, res: Response, next: NextFunction) {
        try {
            const kitId = Number(req.query.kitId) || undefined;
            const kitComponent = await KitComponentService.findAll({ kitId });
            res.render("kit-components/index", { kitComponent});
        } catch (error) {
            next(error);
        }
    }

    static async show(req: Request, res: Response, next: NextFunction) {
        try{
            const kitId = Number(req.params.kitId);
            const componentId = Number(req.params.componentId);
            const kitComponent = await KitComponentService.findById(kitId, componentId);

            if (!kitComponent) {
                res.status(404).json({
                    message: "Kit Component not found",
                });
                return;
            }

           res.render("kit-components/show", { kitComponent});
        } catch (error) {
            next(error);
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
    try {
        const kitId = Number(req.params.kitId);

        res.render("kit-components/create", { kitId });
    } catch (error) {
        next(error);
    }
    }

    static async store(req: Request, res: Response, next: NextFunction) {
        try{
            const kitId = Number(req.params.kitId);
            const componentId = Number(req.params.componentId);

            const kitComponent = await KitComponentService.findById(kitId, componentId);

            if (!kitComponent) {
                res.status(404).json({
                    message: "Kit Component not found",
                });
                return;
            }

            if (!(await ArticleService.canManage(kitId, res.locals.authUser.user.id))) {
                res.status(403).json({
                    message: "Only the kit author or an admin can change its components"
                });
                return;
            }

            const { quantity } = req.body;
            if (quantity === undefined) {
                res.status(400).json({
                    message: "quantity is required"
                });
                return;
            }

            const updateKitComponent = await KitComponentService.create({
                kitId,
                componentId,
                quantity,
            });

            res.redirect("/kit-components");
        } catch (error) {
            next(error);
        }
    }

    static async edit(req: Request, res: Response, next: NextFunction) {
        try{
            const kitId = Number(req.params.kitId);
            const componentId = Number(req.params.componentId);

            const kitComponent = await KitComponentService.findById(kitId, componentId);

            if (!kitComponent) {
                res.status(404).json({
                    message: "Kit Component not found",
                });
                return;
            }

            if (!(await ArticleService.canManage(kitId, res.locals.authUser.user.id))) {
                res.status(403).json({
                    message: "Only the kit author or an admin can change its components"
                });
                return;
            }

            const { quantity } = req.body;
            if (quantity === undefined) {
                res.status(400).json({
                    message: "quantity is required"
                });
                return;
            }

            const updateKitComponent = await KitComponentService.update(
                kitComponent,
                { quantity }
            );

            res.render("kit-components/edit", { kitComponent });
        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try{
            const kitId = Number(req.params.kitId);
            const componentId = Number(req.params.componentId);

            const kitComponent = await KitComponentService.findById(kitId, componentId);

            if (!kitComponent) {
                res.status(404).json({
                    message: "Kit Component not found",
                });
                return;
            }

            if (!(await ArticleService.canManage(kitId, res.locals.authUser.user.id))) {
                res.status(403).json({
                    message: "Only the kit author or an admin can change its components"
                });
                return;
            }

            const { quantity } = req.body;
            if (quantity === undefined) {
                res.status(400).json({
                    message: "quantity is required"
                });
                return;
            }

            const updateKitComponent = await KitComponentService.update(
                kitComponent,
                { quantity }
            );

            res.redirect("/kitComponents");
        } catch (error) {
            next(error);
        }
    }

    static async destroy(req: Request, res: Response, next: NextFunction) {
        try {
            const kitId = Number(req.params.kitId);
            const componentId = Number(req.params.componentId);

            const kitComponent = await KitComponentService.findById(kitId, componentId);

            if (!kitComponent) {
                res.status(404).json({
                    message: "Kit Component not found",
                });
                return;
            }

            if (!(await ArticleService.canManage(kitId, res.locals.authUser.user.id))) {
                res.status(403).json({
                    message: "Only the kit author or an admin can change its components"
                });
                return;
            }

            await KitComponentService.delete(kitComponent);
            res.redirect("/kit-components");
        } catch (error) {
            next(error);
        }
    }
}
