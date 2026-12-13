import { NextFunction, Request, Response } from "express";
import { TaskService } from "../service/tasks.service";
import { httpResponseUtil } from "../utils/http-response.util";
import { HTTP_STATUS } from "../utils/http-status";

export class TasksController {
    static async createTask(req:Request,res:Response):Promise<void>{
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await TaskService.createTask(userId,req.body)
            httpResponseUtil.success({
            res,
            statusCode: HTTP_STATUS.CREATED,
            message: 'Task created successfully',
            data: result,
            });
    }
    static async getProjects(req:Request,res:Response):Promise<void>{
            const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await TaskService.getProjects(userId)
          httpResponseUtil.success({
            res,
            statusCode: HTTP_STATUS.OK,
            message: 'Projects received successfully',
            data: result,
         });    
    }
    static async getProjectsMember(req:Request,res:Response):Promise<void>{
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const result = await TaskService.getProjectsMember(userId)
        httpResponseUtil.success({
            res,
            statusCode: HTTP_STATUS.OK,
            message: 'Projects received successfully',
            data: result,
         }); 
    }
    static async changeStatus(req:Request,res:Response):Promise<void>{
        
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
         const {status,projectId,taskId}=req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        } 
        if (!status || !projectId || !taskId) {
        res.status(400).json({ error: "status, projectId and taskId are required." });
        return;
        }
        const result = await TaskService.changeStatus(userId,status,projectId,taskId)
         httpResponseUtil.success({
            res,
            statusCode: HTTP_STATUS.ACCEPTED,
            message: 'Status updated successfully',
            data: result,
         }); 
        
    }
}
