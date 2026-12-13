import { randomInt } from "node:crypto";
import { UsersRepository } from "../repository/users.repository";
import { hashPassword, verifyPassword } from "../utils/password";
import jwt from "jsonwebtoken";
import { CompanyRepository } from "../repository/company.repository";
import { SessionService } from "./session.service";
import z from "zod";
import { registerSchema } from "../schema/loginSchema";
import { AppError } from "../utils/app.error";

export type createUser = z.infer<typeof registerSchema>
export class UsersService{
    static async createUser(input:createUser){
        const existingUser = await UsersRepository.findByEmail(input.email);
        if(existingUser) {
            throw new AppError(409, "User with this email already exists");
        }
        const passwordHash = await hashPassword(input.password);
        const codeHash = randomInt(100000, 1000000).toString();
        const expiresCode = new Date(Date.now() + 15 * 60 * 1000);
       
         const jwtSecret = process.env.JWT_SECRET;
            if (!jwtSecret) {
            throw new AppError(500, "JWT_SECRET is not configured.");
            } 
        const result = await UsersRepository.createUser(input,passwordHash,codeHash,expiresCode);
       
        const token = jwt.sign(
      {
        id: result.id,
        purpose: "email-verification",
      },
      jwtSecret,
      { expiresIn: "15min" },
    );
        return { ...result, token };
       
    }
    static async verifyEmail(userId:string,code:string){
        const users = await UsersRepository.findUser(userId)
        const findUser = users[0]
        if(!findUser){
            throw new AppError(404, "User was not found!");
        }
        if (findUser.usedAt) {
        throw new AppError(400, "Email is already verified");
        }
        const todayDate = new Date()
        if (todayDate >= findUser.expiresAt) {
            throw new AppError(400, "Expiration time has passed , try again!");
        }
        if (findUser.attempts >= 5) {
        throw new AppError(429, "Too many attempts");
        }
        if (code !== findUser.codeHash) {
            await UsersRepository.attempts(userId)
            throw new AppError(400, "Wrong Otp Code , try again");
        }
        const jwtSecret = process.env.JWT_SECRET;
            if (!jwtSecret) {
            throw new AppError(500, "JWT_SECRET is not configured.");
            } 
        const verified = await UsersRepository.verifyEmail(userId)
         const token = jwt.sign(
        {
            id: verified.id,
            purpose: "company-onboarding",
        },
        jwtSecret,
        { expiresIn: "60min" },
        );
        return {...verified,token}
    }
    static async logIn(email:string,password:string){
        const user = await UsersRepository.findByEmail(email)
        if (!user) {
            throw new AppError(400, "Invalid email or password");
        }
        const passwordResult = await verifyPassword(password, user.passwordHash)
        if (!passwordResult) {
             throw new AppError(400, "Invalid email or password");
        }
        const jwtSecret = process.env.JWT_SECRET;
            if (!jwtSecret) {
            throw new AppError(500, "JWT_SECRET is not configured.");
       } 
       if (user.emailVerifiedAt === null) {
         const codeHash = randomInt(100000, 1000000).toString();
        const expiresCode = new Date(Date.now() + 15 * 60 * 1000);
        await UsersRepository.createCode(user.id,codeHash,expiresCode)
        const token = jwt.sign(
          { id: user.id, purpose: "email-verification" },
          jwtSecret,
          { expiresIn: "15min" },
        );

        // Send codeHash through your email service here. Never return it to the client.
        return { next: "verify-email" as const, token };
       }
       const member = await CompanyRepository.getJoinedMember(user.id)

       const token = jwt.sign(
        { id: user.id, purpose: member ? "authenticated-session" : "company-onboarding" },
        jwtSecret,
        { expiresIn: "60min" },
       );
       if (!member) {
         return { next: "company-onboarding" as const, token };
       }

       const refreshToken = await SessionService.createRefreshSession(member.userId);
       return { next: "dashboard" as const, token, refreshToken, member };
    }
    static async logOut(refreshToken?:string){
        if (refreshToken) {
            await SessionService.revokeRefreshToken(refreshToken)
        }
    }
}
export class RefreshService{
    static async rotateAccessToken(refreshToken:string){
         if (!process.env.JWT_SECRET) {
            throw new AppError(500, "JWT_SECRET is not configured.");
        }

        const { userId, refreshToken: newRefreshToken } =
            await SessionService.rotateRefreshToken(refreshToken);
        const member = await CompanyRepository.getJoinedMember(userId);
        if (!member) {
            await SessionService.revokeRefreshToken(newRefreshToken);
            throw new AppError(400, "User no longer has an active membership.");
        }

        const newAccessToken = jwt.sign(
            { id: userId, purpose: "authenticated-session" },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return { newAccessToken, newRefreshToken };
    }
}
