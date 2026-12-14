import { Request, Response } from "express";
import { SettingsService } from "../service/settings.service";
import { HTTP_STATUS } from "../utils/http-status";
import { httpResponseUtil } from "../utils/http-response.util";

export class SettingsController {
    static async editUser(req:Request,res:Response){
        
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await SettingsService.editUser(userId,req.body)
       httpResponseUtil.success({
         res,
         statusCode: HTTP_STATUS.OK,
          message: 'User was edited successfully',
        data: result,
        });
       
    }
    static async editCompany(req:Request,res:Response){
        
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await SettingsService.editCompany(userId,req.body)
        httpResponseUtil.success({
         res,
         statusCode: HTTP_STATUS.OK,
          message: 'Company was edited successfully',
        data: result,
        });
    }
}