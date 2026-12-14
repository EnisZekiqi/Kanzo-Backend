import { CompanyRepository } from "../repository/company.repository"
import jwt from "jsonwebtoken";
import { NotificationService } from "./notification.service";
import { SessionService } from "./session.service";
import z from "zod";
import { createCompanySchema } from "../schema/companySchema";
import { AppError } from "../utils/app.error";

export type CreateCompany = z.infer<typeof createCompanySchema>
export class CompanyService {
   static async getDetails(userId:string){
    const result = await CompanyRepository.getDetails(userId)
    
    const domain = result.email.split("@")[1] ?? ""
        const freeEmailDomains = new Set([
        "gmail.com",
        "hotmail.com",
        "outlook.com",
        "yahoo.com",
        ]);
        const isBusinessEmail = !freeEmailDomains.has(domain);

    const suggestedCompanyName = isBusinessEmail
      ? domain.split(".")[0]
      : null;

        const existingCompany =
        suggestedCompanyName
            ? await CompanyRepository.findByName(suggestedCompanyName)
            : null

            const shouldSuggestCompany =
        isBusinessEmail &&
        suggestedCompanyName !== null &&
        existingCompany === null
    return {
        ...result,
        companyRecommendation:{
        suggestedCompanyName,
        shouldSuggestCompany:shouldSuggestCompany
        }
    }
   }
   static async createCompany(userId:string,input:CreateCompany){
    const result = await CompanyRepository.createCompany(userId,input)
    const jwtSecret = process.env.JWT_SECRET;
            if (!jwtSecret) {
            throw new AppError(500,"JWT_SECRET is not configured.");
       }
       const token = jwt.sign(
         { id: userId, companyId: result.id, purpose: "authenticated-session" },
            jwtSecret,
            { expiresIn: "1hr" },
         ); 
       const refreshToken = await SessionService.createRefreshSession(userId);
    return { ...result, token, refreshToken };
   }
   static async getDashboardSession(userId:string){
    const membership = await CompanyRepository.getActiveMembership(userId);
    return membership ? { userId, membership } : null;
   }
   static async joinCompany(userId:string,tokenHash:string){
    const findCompany = await CompanyRepository.findCompany(tokenHash)
    if (!findCompany) {
        throw new AppError(404,"Companies invitation link was not found !");
    }
    const companyId = findCompany.companyId

    const existingMembership =
        await CompanyRepository.getMembershipForCompany(userId, companyId);

    if (existingMembership?.status === "REJECTED") {
        throw new AppError(
            403,"Your invitation request was rejected. Please try again later."
        );
    }

    if (existingMembership?.status === "PENDING") {
        return [existingMembership];
    }

    if (existingMembership?.status === "ACTIVE") {
        throw new AppError(409,"You are already a member of this company.");
    }

    const pendingUser = await CompanyRepository.pendingUser(userId,companyId)
    await NotificationService.notifyCompanyJoinRequested({
        actorId: userId,
        companyId,
    });
    return pendingUser
}
static async getMembership(userId: string) {
  return CompanyRepository.getMembership(userId);
}
}
