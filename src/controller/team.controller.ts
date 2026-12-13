import { Router,Request, Response,NextFunction } from "express";
import { TeamService } from "../service/team.service";
import { httpResponseUtil } from "../utils/http-response.util";
import { HTTP_STATUS } from "../utils/http-status";
export class TeamController {
    static async getTeam(req:Request,res:Response){
        
            const userId = (req as Request & { user?: { id?: string } }).user?.id;
             const page = parseInt(req.query.page as string,10) || 1
             const limit = parseInt(req.query.limit as string, 10) || 10;
             const search = (req.query.search as string) || ''
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        } 
        const result = await TeamService.getTeam(userId, page, limit, search)
         const response = ({
            team:result.team,
            pagination:{
                page:result.page,
                limit:result.limit,
                total:result.total,
                totalPages:result.totalPages
            }
         })
         httpResponseUtil.success({
            res,
               statusCode: HTTP_STATUS.OK,
                message: 'Team received successfully',
               data: response,
            });
    }
    static async changeRole(req:Request,res:Response){
        
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
          const {memberId,status} = req.body
        if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }    
        const result = await TeamService.changeRole(userId,memberId,status)
          httpResponseUtil.success({
            res,
               statusCode: HTTP_STATUS.ACCEPTED,
                message: 'Team role changed successfully',
               data: result,
            });
        
    }
    static async getMemberDashboard(req:Request,res:Response){
        
         const userId = (req as Request & { user?: { id?: string } }).user?.id;
          if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }

        const [completion,deadlines,projects] = await Promise.all([
           TeamService.getTaskCompletition(userId),
           TeamService.getUpcomingDeadlines(userId),
           TeamService.getMemberProjects(userId) 
        ])
        const result = ({
            completion,
            deadlines,
            projects
        })
         httpResponseUtil.success({
            res,
               statusCode: HTTP_STATUS.OK,
                message: 'Member dashboard received successfully',
               data: result,
            });
    }
    static async getAdminDashboard(req:Request,res:Response){ 
        const userId = (req as Request & { user?: { id?: string } }).user?.id;
          if (!userId) {
        res.status(401).json({ error: "Verification token is missing." });
        return;
        }
        const [completion,attention,activity]=await Promise.all([
           TeamService.getCompletion(userId),
           TeamService.getAttention(userId),
           TeamService.getActivity(userId) 
        ])
        const result = ({
            completion,
            attention,
            activity
        })
          httpResponseUtil.success({
            res,
               statusCode: HTTP_STATUS.OK,
                message: 'Admin dashboard received successfully',
               data: result,
            });
    }
}