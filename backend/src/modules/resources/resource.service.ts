import { Op, WhereOptions } from "sequelize";
import { Resource } from "./resource.model.js";
import { User } from "../users/user.model.js";
import { Tag } from "../tags/tag.model.js";
import { Article } from "../articles/article.model.js";
import { Simulation } from "../simulations/simulation.model.js";
import { RbacService } from "../rbac/rbac.service.js";

export interface ResourceFilters {
    search?: string;
    type?: string;
    topic?: string;
    difficulty?: string;
    status?: string;
    authorId?: number;
    tag?: string;
}

export interface ResourceViewer {
    userId?: number;
    isAdmin?: boolean;
}

export interface ResourceData {
    title?: string;
    description?: string | null;
    type?: string | null;
    topic?: string | null;
    difficulty?: string | null;
    url?: string | null;
    status?: string;
    publishedAt?: Date | null;
}

const PUBLISH_FIELDS = ["description", "type", "topic", "difficulty", "url"] as const;

const isFilled = (value: unknown) => typeof value === "string" && value.trim() !== "";

export class ResourceService {
    static async findAll(filters: ResourceFilters = {}, viewer: ResourceViewer = {}) {
        const where: WhereOptions = {};

        if (!viewer.isAdmin) {
            Object.assign(where, {
                [Op.or]: [
                    { status: "published" },
                    ...(viewer.userId ? [{ authorId: viewer.userId }] : []),
                ],
            });
        }
        if (filters.search) {
            Object.assign(where, { title: { [Op.iLike]: `%${filters.search}%` } });
        }
        if (filters.type) {
            Object.assign(where, { type: filters.type });
        }
        if (filters.topic) {
            Object.assign(where, { topic: filters.topic });
        }
        if (filters.difficulty) {
            Object.assign(where, { difficulty: filters.difficulty });
        }
        if (filters.status) {
            Object.assign(where, { status: filters.status });
        }
        if (filters.authorId) {
            Object.assign(where, { authorId: filters.authorId });
        }

        return Resource.findAll({
            where,
            include: [
                { model: User, as: "author", attributes: ["id", "name"] },
                {
                    model: Tag,
                    as: "tags",
                    attributes: ["id", "name", "slug"],
                    through: { attributes: [] },
                    ...(filters.tag ? { where: { slug: filters.tag } } : {}),
                },
            ],
            order: [["id", "ASC"]],
        });
    }

    static async findById(id: number) {
        return Resource.findByPk(id, {
            include: [
                { model: User, as: "author", attributes: ["id", "name"] },
                { model: Tag, as: "tags", attributes: ["id", "name", "slug"], through: { attributes: [] } },
                { model: Article, as: "articles", attributes: ["id", "name", "type"], through: { attributes: [] } },
                { model: Simulation, as: "simulations", attributes: ["id", "title", "platform"], through: { attributes: [] } },
            ],
        });
    }

    static async canView(resource: Resource, userId?: number) {
        if (resource.status === "published") return true;
        if (!userId) return false;
        return resource.authorId === userId || RbacService.isAdmin(userId);
    }

    static async canManage(resourceId: number, userId: number) {
        const resource = await Resource.findByPk(resourceId, { attributes: ["id", "authorId"] });
        return resource?.authorId === userId || RbacService.isAdmin(userId);
    }

    static validate(data: ResourceData) {
        if (!isFilled(data.title)) {
            return "title is required";
        }
        if (data.status !== "published") {
            return null;
        }
        const missing = PUBLISH_FIELDS.filter(field => !isFilled(data[field]));
        if (missing.length) {
            return `Fields required to publish: ${missing.join(", ")}`;
        }
        if (!data.url?.toLowerCase().startsWith("https://")) {
            return "url must start with https:// to publish";
        }
        return null;
    }

    static async create(data: ResourceData & { authorId: number; title: string }) {
        const publishedAt = data.status === "published" ? data.publishedAt ?? new Date() : data.publishedAt ?? null;
        return Resource.create({ ...data, publishedAt });
    }

    static async update(resource: Resource, data: ResourceData) {
        const changes = { ...data };
        if (data.status === "published" && !resource.publishedAt && !data.publishedAt) {
            changes.publishedAt = new Date();
        }
        await resource.update(changes, {
            fields: ["title", "description", "type", "topic", "difficulty", "url", "status", "publishedAt"],
        });
        return ResourceService.findById(resource.id);
    }

    static async delete(resource: Resource) {
        await resource.destroy();
    }
}
