import { Request,Response } from "express";
import { CompanyService } from "../service/company.service";
import { REFRESH_TOKEN_TTL_MS } from "../service/session.service";
import { HTTP_STATUS } from "../utils/http-status";
import { httpResponseUtil } from "../utils/http-response.util";

export class CompanyController {
    static async getDetails(req:Request,res:Response){
       
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
            res.status(401).json({ error: "Verification token is missing." });
            return;
        }
        const result = await CompanyService.getDetails(userId)       
        httpResponseUtil.success({
         res,
        statusCode: HTTP_STATUS.OK,
         message: 'Result received successfully',
        data: result,
     }); 
    }
    static async createCompany(req:Request,res:Response){
       
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
       
        if (!userId) {
            res.status(401).json({ error: "Verification token is missing." });
            return;
        }
        const result = await CompanyService.createCompany(userId,req.body)
         res.clearCookie("companyToken", {
            httpOnly: true,
            sameSite: "strict",
            secure: process.env.NODE_ENV === "production",
            path: "/",
        });
        const isProduction = process.env.NODE_ENV === "production";
        res.cookie("accessToken", result.token, {
        httpOnly: true,
        sameSite: "strict",
        secure: isProduction,
        path: "/",
        maxAge: 60 * 60 * 1000,
      })
        res.cookie("refreshToken", result.refreshToken, {
            httpOnly: true,
            sameSite: "strict",
            secure: isProduction,
            path: "/",
            maxAge: REFRESH_TOKEN_TTL_MS,
        });
        const { token: _token, refreshToken: _refreshToken, ...response } = result;
       
        httpResponseUtil.success({
         res,
        statusCode: HTTP_STATUS.OK,
         message: 'Admin dashboard received successfully',
        data: response,
     }); 
    }
    static async joinCompany(req:Request,res:Response){
       
            const userId = (req as Request & { user?: { id?: string } }).user?.id;
            const {tokenHash} = req.body
         if (!userId) {
            res.status(401).json({ error: "Verification token is missing." });
            return;
        }
        if (!tokenHash) {
            res.status(401).json({ error: "invitation link is missing." });
            return
        }
        const result = await CompanyService.joinCompany(userId,tokenHash)
        return res.status(201).json({
        stage: "join-pending",
        membership: result[0],
        });
        
    }
}
