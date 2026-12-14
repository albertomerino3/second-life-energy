import { Request, Response, NextFunction } from "express";
import { ArticleService } from "./article.service.js";
import { RbacService } from "../rbac/rbac.service.js";

const STUDENT_STATUSES = ["draft", "in_review"];

export class ArticleController {
    static async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const { search, categoryId, type, status, available, sort, order } = req.query;
            const articles = await ArticleService.findAll({
                search: typeof search === "string" ? search : undefined,
                categoryId: Number(categoryId) || undefined,
                type: typeof type === "string" ? type : undefined,
                status: typeof status === "string" ? status : undefined,
                available: available === undefined ? undefined : available === "true",
                sort: typeof sort === "string" ? sort : undefined,
                order: typeof order === "string" ? order : undefined,
            });
            res.json(articles);
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const article = await ArticleService.findById(id);
            if (!article) {
                res.status(404).json({
                    message: "Article not found",
                });
                return;
            }
            res.json(article);
        } catch (error) {
            next(error);
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { categoryId, name, description, type, specifications, stock, status } = req.body;
            const createdById = res.locals.authUser.user.id;
            if (!categoryId || !name || !description || !type) {
                res.status(400).json({
                    message: "categoryId, name, description and type are required",
                });
                return;
            }
            if (status && status !== "draft" && await ArticleService.isStudent(createdById)) {
                res.status(403).json({
                    message: "Students can only create articles as draft",
                });
                return;
            }
            const article = await ArticleService.create({
                categoryId,
                createdById,
                name,
                description,
                type,
                specifications,
                stock,
                status,
            });
            res.status(201).json(article);
        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const article = await ArticleService.findById(id);
            if (!article) {
                res.status(404).json({
                    message: "Article not found",
                });
                return;
            }
            const userId = res.locals.authUser.user.id;
            if (article.createdById !== userId && !(await RbacService.isAdmin(userId))) {
                res.status(403).json({
                    message: "You can only edit your own articles",
                });
                return;
            }
            const { createdById, ...data } = req.body;
            const changesStatus = data.status !== undefined && data.status !== article.status;
            if (changesStatus && !STUDENT_STATUSES.includes(data.status) && await ArticleService.isStudent(userId)) {
                res.status(403).json({
                    message: "Students can only send their articles to review or back to draft",
                });
                return;
            }
            const updatedArticle = await ArticleService.update(
                article,
                data,
                userId
            );
            res.json(updatedArticle);
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);
            const article = await ArticleService.findById(id);
            if (!article) {
                res.status(404).json({
                    message: "Article not found",
                });
                return;
            }
            await ArticleService.delete(article);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}