import { Router } from "express";
import { verifyAccess } from "./admin.routes";
import { NotificationsController } from "../controller/notification.controller";


export const notificationsRouter = Router()

notificationsRouter.get(
  "/notifications",
  verifyAccess,
  NotificationsController.getNotifications
);

notificationsRouter.patch(
  "/notifications/:id/read",
  verifyAccess,
  NotificationsController.markAsRead
);

notificationsRouter.patch(
  "/notifications/read-all",
  verifyAccess,
  NotificationsController.markAllAsRead
);
