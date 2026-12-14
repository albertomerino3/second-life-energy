import { ArticleReview } from "./article-review.model.js";
import { Article } from "../articles/article.model.js";
import { User } from "../users/user.model.js";
import { ArticleService } from "../articles/article.service.js";
import { sequelize } from "../../config/database.js";

const includeArticle = { model: Article, as: "article", attributes: ["id", "name", "type", "status"] };
const includeReviewer = { model: User, as: "reviewer", attributes: ["id", "name"] };

export class ArticleReviewService {
    static async findAll(filters: { articleId?: number; decision?: string; articleAuthorId?: number } = {}) {
        const where: Record<string, unknown> = {};
        if (filters.articleId) where.articleId = filters.articleId;
        if (filters.decision) where.decision = filters.decision;

        return ArticleReview.findAll({
            where,
            include: [
                {
                    ...includeArticle,
                    ...(filters.articleAuthorId ? { where: { createdById: filters.articleAuthorId } } : {}),
                },
                includeReviewer,
            ],
            order: [["id", "ASC"]],
        });
    }

    static async findById(id: number) {
        return ArticleReview.findByPk(id, {
            include: [includeArticle, includeReviewer],
        });
    }

    static async create(data: {
        articleId: number,
        reviewerId: number,
        decision: string,
        comments?: string | null,
    }) {
        const articleReview = await sequelize.transaction(async (transaction) => {
            const created = await ArticleReview.create(data, { transaction });
            const article = await Article.findByPk(created.articleId, { transaction });
            if (!article) return created;
            const previousStatus = article.status;
            await article.update({ status: created.decision === "approved" ? "published" : "returned" }, { transaction });
            await ArticleService.auditStatus(article, previousStatus, created.reviewerId, transaction);
            return created;
        });

        return ArticleReviewService.findById(articleReview.id);
    }

    static async update(
        articleReview: ArticleReview,
        data: {
            comments?: string | null;
        }
    ) {
        return articleReview.update(data, {
            fields: ["comments"],
        });
    }

    static async delete(articleReview: ArticleReview) {
        await articleReview.destroy();
    }
}
