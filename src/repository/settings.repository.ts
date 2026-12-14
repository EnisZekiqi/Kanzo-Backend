import { and, eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";
import { companies } from "../db/company";
import { AppError } from "../utils/app.error";
import { EditCompany } from "../utils/responseType";

interface EditUser {
  firstName?: string;
  lastName?: string;
  passwordHash?: string;
}

interface EditCompanyInfo {
  slug?: string;
  domain?: string;
  description?: string;
  logoUrl?: string;
}

export class SettingsRepository {
   static async getUser(userId:string): Promise<typeof users.$inferSelect | null>{
    const result = await db.select()
    .from(users).where(eq(users.id,userId))
    return result[0] ?? null
   }
   static async updateUser(userId: string,data:EditUser): Promise<(typeof users.$inferSelect)[]> {
  return await db.transaction(async(tx)=>{
    const user = await tx.select()
    .from(users).where(eq(users.id,userId)).limit(1)
    const lastUpdate =user[0]
        if (!lastUpdate) {
    throw new AppError(404,"User does not exist");
    }
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    if (lastUpdate.updatedAt > sevenDaysAgo) {
        const nextUpdateDate = new Date(Number(lastUpdate.updatedAt) + 7 * 24 * 60 * 60 * 1000);
        const remainingDays = Math.ceil((Number(nextUpdateDate) - Date.now()) / (24 * 60 * 60 * 1000));
        throw new AppError(403, `User needs to wait ${remainingDays} day(s) to update again`);
    }
    const result =await tx
    .update(users)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning();
    return result
  }) 
}
static async editCompany(userId:string,data:EditCompanyInfo):Promise<EditCompany> {
return await db.transaction(async(tx)=>{
    const user = await tx.select()
    .from(companies).where( eq(companies.createdBy,userId))
    const lastUpdate = user[0]
      if (!lastUpdate) {
    throw new AppError(404,"User does not exist");
    }
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    if (lastUpdate.updatedAt > sevenDaysAgo) {
      const nextUpdateDate = new Date(Number(lastUpdate.updatedAt) + 7 * 24 * 60 *60 * 1000 )
      const remainingDays = Math.ceil((Number(nextUpdateDate) - Date.now()) / (24 * 60 * 60 * 1000))  
      throw new AppError(403,`User needs to wait ${remainingDays} day(s) to update again`);
    }
    const result =await tx
    .update(companies)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(companies.createdBy, userId))
    .returning();
    return result
})
}

}