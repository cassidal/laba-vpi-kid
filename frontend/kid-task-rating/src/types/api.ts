// API Types based on OpenAPI spec

export interface UserDTO {
  id: number;
  fullName: string;
  position?: string;
  brs: number;
  quarterlyMinBrs: number;
  groupId?: number;
  groupName?: string;
}

export interface GroupDTO {
  id: number;
  name: string;
  leaderId?: number;
  leaderName?: string;
  parentGroupId?: number;
  projects?: ProjectDTO[];
  members?: UserDTO[];
}

export interface ProjectDTO {
  id: number;
  name: string;
  description?: string;
  deadline?: string;
  authorId: number;
  authorName?: string;
  groupId?: number;
  groupName?: string;
}

export interface TaskDTO {
  id: number;
  title: string;
  description?: string;
  status: TaskStatus;
  resolution?: TaskResolution;
  priority: TaskPriority;
  deadline?: string;
  brsValue: number;
  projectId?: number;
  projectName?: string;
  authorId: number;
  authorName?: string;
  assigneeIds?: number[];
  assigneeNames?: string[];
}

export interface ExecutionCardDTO {
  id: number;
  description?: string;
  fileUrl?: string;
  taskId: number;
  authorId: number;
  authorName?: string;
  createDate: string;
}

export type TaskStatus = "NEW" | "IN_DISCUSSION" | "IN_PROGRESS" | "CLOSED";
export type TaskResolution = "COMPLETED" | "COMPLETED_LATE" | "NOT_COMPLETED";
export type TaskPriority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  fullName: string;
  position?: string;
  groupId?: number;
  quarterlyMinBrs?: number;
}

export interface RegisterResponse {
  message: string;
  username: string;
  token: string;
}

export interface TaskStatusUpdateRequest {
  status: TaskStatus;
  resolution?: TaskResolution;
}

export interface TaskRateRequest {
  resolution: TaskResolution;
  pointsOverride?: number;
}

export interface ExecutionCardCreateRequest {
  description?: string;
  fileUrl?: string;
}

export interface GroupCreateRequest {
  name: string;
  leaderId?: number;
  parentGroupId?: number;
}

export interface ProjectMemberDTO {
  userId: number;
  projectId: number;
  role?: string;
}

export interface ProjectMemberAddRequest {
  userId: number;
  role?: string;
}
