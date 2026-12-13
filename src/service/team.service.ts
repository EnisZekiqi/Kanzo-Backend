import { TeamRepository } from "../repository/team.repository"
import { Activity, Attention, getCompletion, MemberProject, Upcoming } from "../utils/responseType"

export class TeamService {
    static async getTeam(userId:string,page:number,limit:number,search:string){
        const offset = (page -1)*limit

        const team = await TeamRepository.getTeam(userId,offset,limit,search)
        if (Array.isArray(team)) {
            return {
                team: [],
                total: 0,
                page,
                limit,
                totalPages: 0
            }
        }
        return {
            team:team.team,
            total:team.total,
            page,
            limit,
            totalPages:Math.ceil(team.total / limit)
        }
    }
    static async changeRole(userId:string,memberId:string,status:string){
        const team = await TeamRepository.changeRole(userId,memberId,status)
        return team
    }
    static async getTaskCompletition(userId:string){
        const taskCompletition = await TeamRepository.getTaskCompletition(userId)
        return taskCompletition
    }
    static async getUpcomingDeadlines(userId:string):Promise<Upcoming>{
        const upcoming = await TeamRepository.getUpcomingDeadlines(userId)
        return upcoming
    }
    static async getMemberProjects(userId:string):Promise<MemberProject>{
        const memberProject = await TeamRepository.getMemberProjects(userId)
        return memberProject
    }
    static async getCompletion(userId:string):Promise<getCompletion>{
        const completion = await TeamRepository.getTaskCompletion(userId)
        return completion
    }
    static async getAttention(userId:string):Promise<Attention>{
        const attention = await TeamRepository.getAttention(userId)
        return attention
    }
    static async getActivity(userId:string):Promise<Activity>{
        const activity = await TeamRepository.getActivity(userId)
        return activity
    }
}