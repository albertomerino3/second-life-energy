import { Request, Response, NextFunction } from "express";
import { ArticleReviewService } from "./article-review.service.js";
import { ArticleService } from "../articles/article.service.js";
import { RbacService } from "../rbac/rbac.service.js";

export class ArticleReviewController {
    static async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const userId = res.locals.authUser.user.id;
            const articleReview = await ArticleReviewService.findAll({
                articleId: Number(req.query.articleId) || undefined,
                decision: typeof req.query.decision === "string" ? req.query.decision : undefined,
                articleAuthorId: await ArticleService.isStudent(userId) ? userId : undefined,
            });
            res.json(articleReview);
        } catch (error) {
            next(error);
        }
    }

    static async getById(req: Request, res: Response, next: NextFunction) {
        try{
            const id = Number(req.params.id);
            const articleReview = await ArticleReviewService.findById(id);

            if (!articleReview) {
                res.status(404).json({
                    message: "Article Review not found",
                });
                return;
            }

            const userId = res.locals.authUser.user.id;
            if (await ArticleService.isStudent(userId) && !(await ArticleService.isAuthor(articleReview.articleId, userId))) {
                res.status(403).json({
                    message: "You can only see the reviews of your own articles",
                });
                return;
            }

            res.json(articleReview);
        } catch (error) {
            next(error);
        }
    }

    static async create(req: Request, res: Response, next: NextFunction) {
        try{
            const { articleId, decision, comments} = req.body;
            const reviewerId = res.locals.authUser.user.id;
            if (!articleId || !decision) {
                res.status(400).json({
                    message: "articleId and decision are required",
                });
                return;
            }

            const article = await ArticleService.findById(Number(articleId));
            if (!article) {
                res.status(404).json({
                    message: "Article not found",
                });
                return;
            }
            if (article.status !== "in_review") {
                res.status(409).json({
                    message: "Only articles in review can be reviewed",
                });
                return;
            }

            const articleReview = await ArticleReviewService.create({
                articleId: article.id,
                reviewerId,
                decision,
                comments,
            });

            res.status(201).json(articleReview);

        } catch (error) {
            next(error);
        }
    }

    static async update(req: Request, res: Response, next: NextFunction) {
        try{
            const id = Number(req.params.id);

            const articleReview = await ArticleReviewService.findById(id);

            if (!articleReview) {
                res.status(404).json({
                    message: "Article Review not found",
                });
                return;
            }

            const userId = res.locals.authUser.user.id;
            if (articleReview.reviewerId !== userId && !(await RbacService.isAdmin(userId))) {
                res.status(403).json({
                    message: "You can only edit your own reviews",
                });
                return;
            }

            const updateArticleReview = await ArticleReviewService.update(
                articleReview,
                req.body
            );

            res.json(updateArticleReview);
        } catch (error) {
            next(error);
        }
    }

    static async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const id = Number(req.params.id);

            const articleReview = await ArticleReviewService.findById(id);

            if (!articleReview) {
                res.status(404).json({
                    message: "Article Review not found",
                });
                return;
            }

            await ArticleReviewService.delete(articleReview);

            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}