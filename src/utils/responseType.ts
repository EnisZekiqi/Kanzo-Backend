export type CreateTask ={
 companyId: string;
 id: string;
 createdAt: Date;
 updatedAt: Date;
 description: string | null;
 createdBy: string;
 status: "TODO" | "IN_PROGRESS" | "DONE";
 projectId: string;
 title: string;
 priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
 assigneeId: string | null;
 dueDate: string | null;
 position: number;
 completedAt: Date | null;
}

export type getProjects ={
 projectId: string;
 projectName: string;
 projectDescription: string | null;
 members: {
 memberId: string;
 memberFirstName: string | null;
 memberLastName: string | null;
 memberEmail: string | null;
 }[];
 tasks: {
 taskId: string | null;
 taskTitle: string | null;
 taskDescription: string | null;
 taskStatus: string | null;
 taskPriority: string | null;
 taskAssigned: string | null;
 }[];
}

export type getProjectsMember= {
 projectId: string;
 projectName: string;
 projectDescription: string | null;
 assignedMember: {
 memberId: string | null;
 firstName: string | null;
 lastName: string | null;
 email: string | null;
 };
 tasks: {
 taskId: string;
 taskTitle: string | null;
 taskDescription: string | null;
 taskStatus: string | null;
 taskPriority: string | null;
 taskAssigned: string | null;
 taskDueDate: string | null;
 taskPosition: number | null;
 }[];
}