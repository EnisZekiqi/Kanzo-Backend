import { randomBytes } from "node:crypto";
import { AdminRepository } from "../repository/admin.repository";
import { NotificationService } from "./notification.service";
import { AppError } from "../utils/app.error";
import z from "zod";
import { createProjectSchema, editProjectSchema } from "../schema/companySchema";

export type createProject = z.infer<typeof createProjectSchema>
export type editProject = z.infer<typeof editProjectSchema>
export class AdminService {
    static async getLink(userId: string) {
        const owner = await AdminRepository.getOwner(userId);

        if (!owner) {
            throw new AppError(404,"Company membership was not found");
        }

        if (owner.role !== "OWNER" || owner.status !== "ACTIVE") {
            throw new AppError(403,"Only an active OWNER has access to this");
        }

        const linkRows = await AdminRepository.getLink(owner.companyId);
        const existingLink = linkRows[0];

        const pendingMembers = linkRows
            .filter((row) => row.userId !== null)
            .map((row) => ({
                userId: row.userId,
                status: row.status,
                role: row.role,
                firstName: row.firstName,
                lastName: row.lastName,
                email: row.email,
                emailVerifiedAt: row.emailVerifiedAt,
            }));
        
        const isExpired =
            existingLink?.expiresAt !== null &&
            existingLink?.expiresAt !== undefined &&
            existingLink.expiresAt.getTime() <= Date.now();

        const shouldCreateNewLink =
            !existingLink ||
            existingLink.revokedAt !== null ||
            isExpired;

        if (!shouldCreateNewLink) {
            return {
                pendingMembers,
                invitationLink: existingLink.tokenHash,
                expiresAt: existingLink.expiresAt,
            };
        }

        const rawToken = randomBytes(32).toString("base64url");
        const newLink = await AdminRepository.createOrReplaceLink(
            owner.companyId,
            owner.userId,
            rawToken
        );

        if (!newLink) {
            throw new AppError(403,"Invitation link could not be created");
        }
       

        return {
            pendingMembers,
            invitationLink: rawToken,
            expiresAt: newLink.expiresAt,
        };
    }
    static async approveAccess(userId:string,id:string){
        const owner = await AdminRepository.getOwner(userId);
         if (!owner) {
            throw new AppError(404,"Company membership was not found");
        }

        if (owner.role !== "OWNER" || owner.status !== "ACTIVE") {
            throw new AppError(403,"Only an active OWNER has access to this");
        }
        const approve = await AdminRepository.approveAccess(id)
        if (approve) {
            await NotificationService.notifyMembershipDecision({
                actorId: userId,
                recipientId: approve.userId,
                companyId: approve.companyId,
                approved: true,
                membershipId: approve.id,
            });
        }
        return approve
    }
    static async rejectAccess(userId:string,id:string){
         const owner = await AdminRepository.getOwner(userId);
         if (!owner) {
            throw new AppError(404,"Company membership was not found");
        }

        if (owner.role !== "OWNER" || owner.status !== "ACTIVE") {
            throw new AppError(403,"Only an active OWNER has access to this");
        }
        const reject = await AdminRepository.rejectAccess(id)
        if (reject) {
            await NotificationService.notifyMembershipDecision({
                actorId: userId,
                recipientId: reject.userId,
                companyId: reject.companyId,
                approved: false,
                membershipId: reject.id,
            });
        }
        return reject
    }
    static async getProjects(userId:string){
        const rows = await AdminRepository.getProjects(userId)
        const projects = new Map<string, {
            companyId: string;
            projectId: string ;
            name: string ;
            description: string | null;
            projectStatus: "ACTIVE" | "ARCHIVED" | "PENDING_DELETION";
            createdBy: string;
            key: string ;
            inviteCode:string | null;
            deletionAt: Date | null;
            members: Array<{
                userId: string;
                firstName: string | null;
                lastName: string | null;
                email: string | null;
                joinedAt: Date | null;
            }>;
        }>()

        for (const row of rows) {
            if (
                !row.projectId ||
                !row.name ||
                !row.projectStatus ||
                !row.createdBy ||
                !row.key
            ) continue;

            let project = projects.get(row.projectId)
            if (!project) {
                const newProject = {
                    companyId: row.companyId,
                    projectId: row.projectId,
                    name: row.name,
                    description: row.description,
                    projectStatus: row.projectStatus,
                    createdBy: row.createdBy,
                    key: row.key,
                    inviteCode: row.inviteCode,
                    deletionAt:row.deletionAt,
                    members: [],
                }
                projects.set(row.projectId, newProject)
                project = newProject
            }

            if (row.memberUserId) {
                project?.members.push({
                    userId: row.memberUserId,
                    firstName: row.memberFirstName,
                    lastName: row.memberLastName,
                    email: row.memberEmail,
                    joinedAt: row.joinedAt,
                })
            }
        }

        return [...projects.values()]
    }
    static async getMemberProjects(userId:string){
        const member = await AdminRepository.getMemberProjects(userId)
       return member
    }
    static async createProject(userId:string,input:createProject){
        const owner = await AdminRepository.getOwner(userId)
        if (!owner) {
            throw new AppError(404,"Owner is not found to create project");
        }
        const createdBy = owner.userId
        const companyId= owner.companyId
        const create = await AdminRepository.createProject(input,companyId,createdBy)
        if (create) {
            await NotificationService.notifyProjectCreated({
                actorId: userId,
                companyId,
                projectId: create.id,
                projectName: create.name,
            });
        }
        return create 
    }
    static async editProject(userId:string,input:editProject){
        const editProject = await AdminRepository.editProject(userId,input)
        if (!editProject) {
            throw new AppError(404,"Project could not be edited");
            
        }
        return editProject
    }
    static async archiveProject(userId:string,projectId:string){
        const updateProject = await AdminRepository.archiveProject(userId,projectId)
        if (!updateProject) {
            throw new AppError(403,"Project not found or access denied");
            
        }
        return updateProject
    }
    static async activeProject(userId:string,projectId:string){
        const updateProject = await AdminRepository.activeProject(userId,projectId)
        if (!updateProject) {
            throw new AppError(403,"Project not found or access denied");
            
        }
        return updateProject
    }
    static async deleteProject(userId:string,projectId:string){
        const deletedProject = await AdminRepository.deleteProject(userId,projectId)
        if (!deletedProject) {
            throw new AppError(403,"Project not found or access denied");
            
        }
        return deletedProject
    }
    static async reArchive(userId:string,projectId:string){
        const reArchive = await AdminRepository.reArchive(userId,projectId)
        if (!reArchive) {
            throw new AppError(403,"Project not found or access denied");
            
        }
        return reArchive
    }
    static async joinProject(userId:string,inviteCode:string){
        const user = await AdminRepository.getUser(userId)
        if (!user) {
            throw new AppError(403,"User is not Active or not a member in a company");
            
        }
        const addCode = await AdminRepository.joinProject(userId,inviteCode)
        await NotificationService.notifyProjectJoined({
            actorId: userId,
            companyId: addCode.companyId,
            projectId: addCode.projectId,
            projectName: addCode.projectName,
            projectCreatorId: addCode.projectCreatorId,
        })
        return addCode
    }
}
