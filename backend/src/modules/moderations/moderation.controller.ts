import { Request, Response, NextFunction } from "express";
import { ModerationService } from "./moderation.service.js";

export class ModerationController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const items = await ModerationService.findAll({
        questionId: Number(req.query.questionId) || undefined,
        answerId: Number(req.query.answerId) || undefined,
      });
      res.json(items);
    } catch (error) {
      next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const item = await ModerationService.findById(id);
      if (!item) {
        res.status(404).json({ message: "Moderation record not found" });
        return;
      }
      res.json(item);
    } catch (error) {
      next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const moderatorId = res.locals.authUser.user.id;
      const { questionId, answerId, action, reason } = req.body;
      if (!action || !reason) {
        res.status(400).json({ message: "action and reason are required" });
        return;
      }
      if (Boolean(questionId) === Boolean(answerId)) {
        res.status(400).json({ message: "Either questionId or answerId must be provided (not both)" });
        return;
      }
      const created = await ModerationService.create({ moderatorId, questionId, answerId, action, reason });
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const item = await ModerationService.findById(id);
      if (!item) {
        res.status(404).json({ message: "Moderation record not found" });
        return;
      }
      const { moderatorId, ...data } = req.body;
      const updated = await ModerationService.update(item, data);
      res.json(updated);
    } catch (error) {
      next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      const item = await ModerationService.findById(id);
      if (!item) {
        res.status(404).json({ message: "Moderation record not found" });
        return;
      }
      await ModerationService.delete(item);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}
