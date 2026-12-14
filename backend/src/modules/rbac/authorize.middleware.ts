import { Request, Response, NextFunction } from "express";
import { RbacService } from "./rbac.service.js";

export const authorize = (requiredPermission: string) => {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {

    const userId = res.locals.authUser?.user?.id;

    const guestPermissions = await RbacService.getGuestPermissions();
    const permissions = userId
      ? [...guestPermissions, ...await RbacService.getUserPermissions(userId)]
      : guestPermissions;

    if (!permissions.includes(requiredPermission)) {
      res.status(userId ? 403 : 401).json({
        message: userId ? "Forbidden: insufficient permissions" : "Authentication required",
      });
      return;
    }

    next();
  };
};
