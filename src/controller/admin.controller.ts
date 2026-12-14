import { Request,Response } from "express";
import { AdminService } from "../service/admin.service";
import { httpResponseUtil } from "../utils/http-response.util";
import { HTTP_STATUS } from "../utils/http-status";

export class AdminController {
   static async getLink(req:Request,res:Response){
    
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await AdminService.getLink(userId)
    httpResponseUtil.success({
      res,
       statusCode: HTTP_STATUS.OK,
       message: 'Link received successfully',
       data: result,
     });
   }
   static async approveAccess(req:Request,res:Response){
    
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {id} =req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        if (!id) {
        res.status(401).json({ error: "user id for approval is missing" });
        return;
        }
        const result = await AdminService.approveAccess(userId,id)
       
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.ACCEPTED,
        message: 'Approved user successfully',
        data: result,
        });
   }
   static async rejectAccess(req:Request,res:Response){
    
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {id} =req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        if (!id) {
        res.status(401).json({ error: "user id for approval is missing" });
        return;
        }
        const result = await AdminService.rejectAccess(userId,id)
        
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.ACCEPTED,
        message: 'Rejected user successfully',
        data: result,
        })
   }
   static async getProjects(req:Request,res:Response){
    
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await AdminService.getProjects(userId)
        
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.OK,
        message: 'Projects received successfully',
        data: result,
        })
   }
   static async getMemberProjects(req:Request,res:Response){
   
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await AdminService.getMemberProjects(userId)
       
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.OK,
        message: 'Members Project received successfully',
        data: result,
        })
   }
   static async createProject(req:Request,res:Response){
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await AdminService.createProject(userId,req.body);
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.CREATED,
        message: 'Project created successfully',
        data: result,
        })
   }
   static async archiveProjects(req:Request,res:Response){
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {projectId}= req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
         if (!projectId) {
        res.status(401).json({ error: "projectid to archive is missing." });
        return;
        }
        const result = await AdminService.archiveProject(userId,projectId)
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.CREATED,
        message: 'Project archived successfully',
        data: result,
        })
   }
   static async editProject(req:Request,res:Response){
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await AdminService.editProject(userId,req.body)
    
        httpResponseUtil.success({
        res,
        statusCode: HTTP_STATUS.CREATED,
        message: 'Project edited successfully',
        data: result,
        })
   }
   static async activeProject(req:Request,res:Response){
    try {
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {projectId}= req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
         if (!projectId) {
        res.status(401).json({ error: "projectid to archive is missing." });
        return;
        }
        const result = await AdminService.activeProject(userId,projectId)
        return res.status(201).json(result)
    } catch (error) {
        console.error("archiveProject failed:", error);

        return res.status(500).json({
            error: error instanceof Error ? error.message : "Internal server error",
        });
        }
   }
   static async deleteProject(req:Request,res:Response){
    try {
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {projectId}= req.body
         if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
         if (!projectId) {
        res.status(401).json({ error: "projectid to archive is missing." });
        return;
        }
        const result = await AdminService.deleteProject(userId,projectId)
        return res.status(202).json(result)
    } catch (error) {
       return res.status(500).json({
            error: error instanceof Error ? error.message : "Internal server error",
        }); 
    }
   }
   static async reArchive(req:Request,res:Response){
    try {
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {projectId}= req.body
         if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
         if (!projectId) {
        res.status(401).json({ error: "projectid to archive is missing." });
        return;
        }
        const result = await AdminService.reArchive(userId,projectId)
        return res.status(201).json(result)
    } catch (error) {
         return res.status(500).json({
            error: error instanceof Error ? error.message : "Internal server error",
        });
    }
   }
   static async joinProject(req:Request,res:Response){
    try {
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        const {inviteCode} = req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        if (!inviteCode) {
            return res.status(400).json({
                error: "invitation key is missing",
            });
        }
        const result = await AdminService.joinProject(userId,inviteCode)
        return res.status(201).json({message:"Project joined successfully!", result})
    } catch (error) {
        res.status(500).json({ error: 'Internal server error' })
    }
   }
}
