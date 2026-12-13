import z from "zod";
import { TaskRepository } from "../repository/task.repository";
import { NotificationService } from "./notification.service";
import { createTaskSchema } from "../schema/tasksSchema";
import { CreateTask, getProjects, getProjectsMember } from "../utils/responseType";


export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export class TaskService {
    static async createTask(userId:string,input:CreateTaskInput):Promise<CreateTask>{
        const result = await TaskRepository.createTask(userId,input)
        if (result.assigneeId && result.companyId) {
            await NotificationService.notifyTaskAssigned({
                actorId: userId,
                assigneeId: result.assigneeId,
                companyId: result.companyId,
                taskId: result.id,
                taskTitle: result.title,
            });
        }
        return result
    }
    static async getProjects(userId: string):Promise<getProjects[]> {
        const result = await TaskRepository.getProjects(userId);

        const projectMap = new Map<string, {
            projectId: string;
            projectName: string;
            projectDescription: string | null;
            members: Array<{
                memberId: string;
                memberFirstName: string | null;
                memberLastName: string | null;
                memberEmail: string | null;
            }>;
            tasks:Array<{
                taskId:string | null,
                taskTitle:string | null,
                taskDescription:string | null,
                taskStatus:string | null,
                taskPriority:string | null,
                taskAssigned:string | null
            }>
        }>();

        for (const row of result) {
            let project = projectMap.get(row.projectId);

            if (!project) {
                project = {
                    projectId: row.projectId,
                    projectName: row.projectName,
                    projectDescription: row.projectDescription,
                    members: [],
                    tasks: [],
                };

                projectMap.set(row.projectId, project);
            }

            if (
            row.memberId &&
            !project.members.some(
                (member) => member.memberId === row.memberId,
            )
            ) {
            project.members.push({
                memberId: row.memberId,
                memberFirstName: row.memberFirstName,
                memberLastName: row.memberLastName,
                memberEmail: row.memberEmail,
            });
            }

            if (
            row.taskId &&
            !project.tasks.some(
                (task) => task?.taskId === row.taskId,
            )
            ) {
            project.tasks.push({
                taskId: row.taskId,
                taskTitle: row.taskTitle,
                taskDescription: row.taskDescription,
                taskStatus: row.taskStatus,
                taskPriority: row.taskPriority,
                taskAssigned: row.taskAssigned,
            });
            }
        }

        return Array.from(projectMap.values());
    }
    static async getProjectsMember(userId: string):Promise<getProjectsMember[]> {
        const result = await TaskRepository.getProjectsMember(userId);

        const projectMap = new Map<string, {
            projectId: string;
            projectName: string;
            projectDescription: string | null;
            assignedMember: {
                memberId: string | null;
                firstName: string | null;
                lastName: string | null;
                email: string | null;
            };
            tasks:Array<{
                taskId:string,
                taskTitle:string | null,
                taskDescription:string | null,
                taskStatus:string | null,
                taskPriority:string | null,
                taskAssigned:string | null,
                taskDueDate:string | null,
                taskPosition:number | null
            }>
        }>();

        for (const row of result) {
            let project = projectMap.get(row.projectId);

            if (!project) {
                project = {
                    projectId: row.projectId,
                    projectName: row.projectName,
                    projectDescription: row.projectDescription,
                    assignedMember:{
                    memberId:row.memberId,
                    firstName:row.memberFirstName,
                    lastName:row.memberLastName,
                    email:row.memberEmail
                    },
                    tasks: [],
                };

                projectMap.set(row.projectId, project);
            }

            
            if (
                row.taskId &&
                !project?.tasks.some(
                    (task) => task.taskId === row.taskId,
                )
            ) {
                project?.tasks.push({
                    taskId:row.taskId,
                    taskTitle: row.taskTitle,
                    taskDescription: row.taskDescription,
                    taskStatus: row.taskStatus,
                    taskPriority: row.taskPriority,
                    taskAssigned: row.taskAssigned,
                    taskDueDate:row.taskDueDate,
                    taskPosition:row.taskPosition
                });
            }
        }

        return Array.from(projectMap.values());
    }
    static async changeStatus(userId:string,status:string,projectId:string,taskId:string){
        const result = await TaskRepository.changeStatus(userId,status,projectId,taskId)
        await NotificationService.notifyTaskStatusChanged({
            actorId: userId,
            taskId: result.id,
            taskTitle: result.taskTitle,
            taskCreatorId: result.taskCreatorId,
            companyId: result.companyId,
            status: result.status,
        });
        return result
    }
}
