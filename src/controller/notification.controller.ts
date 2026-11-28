import { Request, Response } from "express";
import { NotificationService } from "../service/notification.service";

export class NotificationsController {
  static async getNotifications(req: Request, res: Response) {
    try {
      const userId = (req as Request & { user?: { id?: string } }).user?.id;

      if (!userId) {
        return res.status(401).json({
          error: "Authentication required",
        });
      }

      const result = await NotificationService.getForUser(userId);

      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error
          ? error.message
          : "Internal server error",
      });
    }
  }

  static async markAsRead(req: Request, res: Response) {
    try {
      const userId = (req as Request & { user?: { id?: string } }).user?.id;
      const id = Array.isArray(req.params.id)
        ? req.params.id[0]
        : req.params.id;

      if (!userId) {
        return res.status(401).json({
          error: "Authentication required",
        });
      }

      const result = await NotificationService.markAsRead(userId, id);

      return res.status(200).json(result);
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error
          ? error.message
          : "Internal server error",
      });
    }
  }

  static async markAllAsRead(req: Request, res: Response) {
    try {
      const userId = (req as Request & { user?: { id?: string } }).user?.id;

      if (!userId) {
        return res.status(401).json({
          error: "Authentication required",
        });
      }

      await NotificationService.markAllAsRead(userId);

      return res.status(200).json({
        message: "Notifications marked as read",
      });
    } catch (error) {
      return res.status(500).json({
        error: error instanceof Error
          ? error.message
          : "Internal server error",
      });
    }
  }
}
