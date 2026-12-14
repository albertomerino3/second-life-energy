import { Request, Response, NextFunction } from "express";
import { QuestionService } from "./question.service.js";
import { RbacService } from "../rbac/rbac.service.js";

export class QuestionController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await QuestionService.findAll({
        search: typeof req.query.search === "string" ? req.query.search : undefined,
        categoryId: Number(req.query.categoryId) || undefined,
        status: typeof req.query.status === "string" ? req.query.status : undefined,
      });
      res.json(items);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const item = await QuestionService.findById(id);
      if (!item) {
        res.status(404).json({ message: "Question not found" });
        return;
      }
      res.json(item);
    } catch (error) {
      next(error);
    }
  }

  static async getByCategoryId(req: Request, res: Response, next: NextFunction) {
    try {
      const categoryId = Number(req.params.categoryId);
      const items = await QuestionService.findByCategoryId(categoryId);
      res.json(items);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const authorId = res.locals.authUser.user.id;
      const { categoryId, title, content, status } = req.body;
      if (!categoryId || !title || !content) {
        res.status(400).json({ message: "categoryId, title and content are required" });
        return;
      }
      const created = await QuestionService.create({ categoryId, authorId, title, content, status });
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const item = await QuestionService.findById(id);
      if (!item) {
        res.status(404).json({ message: "Question not found" });
        return;
      }
      const userId = res.locals.authUser.user.id;
      if (item.authorId !== userId && !(await RbacService.isAdmin(userId))) {
        res.status(403).json({ message: "You can only edit your own questions" });
        return;
      }
      const { authorId, ...data } = req.body;
      const updated = await QuestionService.update(item, data);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const item = await QuestionService.findById(id);
      if (!item) {
        res.status(404).json({ message: "Question not found" });
        return;
      }
      await QuestionService.delete(item);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
