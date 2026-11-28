import { and, desc, eq, gt, inArray, isNotNull, isNull, lt, ne } from "drizzle-orm";
import { db } from "../db";
import { companyMembers } from "../db/company";
import { notifications } from "../db/notification";


export type NewNotification = typeof notifications.$inferInsert;

export class NotificationRepository {
  static async create(data: NewNotification) {
    const [notification] = await db
      .insert(notifications)
      .values(data)
      .returning();

    if (!notification) {
      throw new Error("Notification could not be created");
    }

    return notification;
  }

  static async findForUser(userId: string) {
    return db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  static async markAsRead(userId: string, notificationId: string) {
    const [notification] = await db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.recipientId, userId),
          isNull(notifications.readAt),
        ),
      )
      .returning();

    return notification ?? null;
  }

  static async markAllAsRead(userId: string) {
    return db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.recipientId, userId),
          isNull(notifications.readAt),
        ),
      );
  }

  static async findCompanyAdministrators(
    companyId: string,
    excludedUserId?: string,
  ) {
    const conditions = [
      eq(companyMembers.companyId, companyId),
      eq(companyMembers.status, "ACTIVE"),
      inArray(companyMembers.role, ["OWNER", "ADMIN"]),
    ];

    if (excludedUserId) {
      conditions.push(ne(companyMembers.userId, excludedUserId));
    }

    const rows = await db
      .select({ userId: companyMembers.userId })
      .from(companyMembers)
      .where(and(...conditions));

    return rows.map((row) => row.userId);
  }
  static async deleteMarkAsRead(){
   const cutoff = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000
  );
    return db.delete(notifications)
    .where(and(
        isNotNull(notifications.readAt),
         lt(notifications.readAt, cutoff)
    ))
  }
}
