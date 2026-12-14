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

export type getCompletion ={
 tasks: {
 id: string;
 projectId: string;
 title: string;
 description: string | null;
 status: "TODO" | "IN_PROGRESS" | "DONE";
 priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
 createdBy: string;
 assigneeId: string | null;
 dueDate: string | null;
 position: number;
 completedAt: Date | null;
 createdAt: Date;
 updatedAt: Date;
 };
 company_members: {
 id: string;
 companyId: string;
 userId: string;
 role: "OWNER" | "ADMIN" | "MEMBER";
 status: "ACTIVE" | "PENDING" | "REJECTED";
 joinedAt: Date | null;
 createdAt: Date;
 updatedAt: Date;
 } | null;
}[]

export type Attention= {
 projectName: string;
 projectStatus: "ACTIVE" | "ARCHIVED" | "PENDING_DELETION";
 tasksTitle: string;
 taskStatus: "TODO" | "IN_PROGRESS" | "DONE";
 tasksDueDate: string | null;
 companyId: string;
}[]

export type Activity= {
 taskId: string;
 taskTitle: string;
 taskStatus: "TODO" | "IN_PROGRESS" | "DONE";
 taskUpdatedAt: Date;
 projectName: string;
 companyId: string;
}[]

export type Upcoming= {
 taskId: string;
 taskTitle: string;
 taskDescription: string | null;
 taskStatus: "TODO" | "IN_PROGRESS" | "DONE";
 taskPriority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
 taskAssigned: string | null;
 taskDueDate: string | null;
 taskPosition: number;
}[]

export type MemberProject= {
 projectId: string;
 projectName: string;
 projectsDescription: string | null;
 joinedAt: Date;
 taskCount: number;
}[]

export type EditCompany={
 id: string;
 name: string;
 slug: string;
 domain: string | null;
 description: string | null;
 logoUrl: string | null;
 createdBy: string;
 createdAt: Date;
 updatedAt: Date;
}[]

export type newCompany= {
 id: string;
 name: string;
 createdAt: Date;
 updatedAt: Date;
 description: string | null;
 slug: string;
 domain: string | null;
 logoUrl: string | null;
 createdBy: string;
}
export type ActiveMembership = {
  membershipId: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  role: "OWNER" | "ADMIN" | "MEMBER";
  logoUrl: string | null;
  status: "ACTIVE" | "PENDING" | "REJECTED";
  firstName: string;
  lastName: string;
  email: string;
  emailVerifiedAt: Date | null;
  createdAt: Date;
};

export type Membership = {
 membershipId: string;
 companyId: string;
 companyName: string;
 companySlug: string;
 role: "OWNER" | "ADMIN" | "MEMBER";
 status: "ACTIVE" | "PENDING" | "REJECTED";
}
export type Owner= {
 id: string;
 companyId: string;
 userId: string;
 role: "OWNER" | "ADMIN" | "MEMBER";
 status: "ACTIVE" | "PENDING" | "REJECTED";
 joinedAt: Date | null;
 createdAt: Date;
 updatedAt: Date;
}