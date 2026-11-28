import { io } from "../index";
import {
  NewNotification,
  NotificationRepository,
} from "../repository/notification.repository";

export class NotificationService {
  static async getForUser(userId: string) {
    return NotificationRepository.findForUser(userId);
  }

  static async markAsRead(userId: string, notificationId: string) {
    const notification = await NotificationRepository.markAsRead(
      userId,
      notificationId,
    );

    if (!notification) {
      throw new Error("Notification was not found");
    }

    return notification;
  }

  static async markAllAsRead(userId: string) {
    await NotificationRepository.markAllAsRead(userId);
  }

  static async create(data: NewNotification) {
    const notification = await NotificationRepository.create(data);

    io.to(`user:${data.recipientId}`).emit("notification:new", notification);

    return notification;
  }

  static async notifyTaskStatusChanged(data: {
    actorId: string;
    taskId: string;
    taskTitle: string;
    taskCreatorId: string;
    companyId: string;
    status: string;
  }) {
    if (data.taskCreatorId === data.actorId) {
      return;
    }

    await this.create({
      recipientId: data.taskCreatorId,
      actorId: data.actorId,
      companyId: data.companyId,
      type: "TASK_STATUS_CHANGED",
      title: "Task status changed",
      message: `Task "${data.taskTitle}" is now ${data.status}.`,
      entityType: "TASK",
      entityId: data.taskId,
    });
  }

  static async notifyTaskAssigned(data: {
    actorId: string;
    assigneeId: string;
    companyId: string;
    taskId: string;
    taskTitle: string;
  }) {
    if (data.actorId === data.assigneeId) {
      return;
    }

    await this.create({
      recipientId: data.assigneeId,
      actorId: data.actorId,
      companyId: data.companyId,
      type: "TASK_ASSIGNED",
      title: "Task assigned to you",
      message: `You were assigned task "${data.taskTitle}".`,
      entityType: "TASK",
      entityId: data.taskId,
    });
  }

  static async notifyCompanyJoinRequested(data: {
    actorId: string;
    companyId: string;
  }) {
    const recipientIds = await NotificationRepository.findCompanyAdministrators(
      data.companyId,
      data.actorId,
    );

    await Promise.all(
      recipientIds.map((recipientId) =>
        this.create({
          recipientId,
          actorId: data.actorId,
          companyId: data.companyId,
          type: "COMPANY_MEMBER_JOIN_REQUESTED",
          title: "New company member request",
          message: "A user requested to join your company.",
          entityType: "MEMBERSHIP",
          entityId: data.actorId,
        }),
      ),
    );
  }

  static async notifyMembershipDecision(data: {
    actorId: string;
    recipientId: string;
    companyId: string;
    approved: boolean;
    membershipId?: string;
  }) {
    const approved = data.approved;

    await this.create({
      recipientId: data.recipientId,
      actorId: data.actorId,
      companyId: data.companyId,
      type: approved ? "COMPANY_MEMBER_APPROVED" : "COMPANY_MEMBER_REJECTED",
      title: approved ? "Company request approved" : "Company request rejected",
      message: approved
        ? "Your request to join the company was approved."
        : "Your request to join the company was rejected.",
      entityType: "MEMBERSHIP",
      entityId: data.membershipId,
    });
  }

  static async notifyProjectJoined(data: {
    actorId: string;
    companyId: string;
    projectId: string;
    projectName: string;
    projectCreatorId: string;
  }) {
    const recipientIds = new Set([
      data.projectCreatorId,
      ...(await NotificationRepository.findCompanyAdministrators(
        data.companyId,
        data.actorId,
      )),
    ]);

    recipientIds.delete(data.actorId);

    await Promise.all(
      [...recipientIds].map((recipientId) =>
        this.create({
          recipientId,
          actorId: data.actorId,
          companyId: data.companyId,
          type: "PROJECT_MEMBER_JOINED",
          title: "New project member",
          message: `A member joined project "${data.projectName}".`,
          entityType: "PROJECT",
          entityId: data.projectId,
        }),
      ),
    );
  }

  static async notifyProjectCreated(data: {
    actorId: string;
    companyId: string;
    projectId: string;
    projectName: string;
  }) {
    const recipientIds = await NotificationRepository.findCompanyAdministrators(
      data.companyId,
      data.actorId,
    );

    await Promise.all(
      recipientIds.map((recipientId) =>
        this.create({
          recipientId,
          actorId: data.actorId,
          companyId: data.companyId,
          type: "PROJECT_CREATED",
          title: "New project created",
          message: `Project "${data.projectName}" was created.`,
          entityType: "PROJECT",
          entityId: data.projectId,
        }),
      ),
    );
  }
}
