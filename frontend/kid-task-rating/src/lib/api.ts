import { toast } from "@/hooks/use-toast";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  UserDTO,
  GroupDTO,
  ProjectDTO,
  TaskDTO,
  TaskStatusUpdateRequest,
  TaskRateRequest,
  ExecutionCardDTO,
  ExecutionCardCreateRequest,
  GroupCreateRequest,
  ProjectMemberDTO,
  ProjectMemberAddRequest,
} from "@/types/api";

// Используем относительный путь для работы через nginx proxy в Docker
// или переменную окружения для разработки
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

class ApiClient {
  private getAuthHeader(): HeadersInit {
    const token = localStorage.getItem("auth_token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...this.getAuthHeader(),
          ...options.headers,
        },
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || `HTTP error! status: ${response.status}`);
      }

      return response.json();
    } catch (error) {
      console.error("API request failed:", error);
      toast({
        title: "Ошибка",
        description: error instanceof Error ? error.message : "Произошла ошибка",
        variant: "destructive",
      });
      throw error;
    }
  }

  // Auth
  async login(data: LoginRequest): Promise<LoginResponse> {
    return this.request<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async register(data: RegisterRequest): Promise<RegisterResponse> {
    return this.request<RegisterResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Users
  async getCurrentUser(): Promise<UserDTO> {
    return this.request<UserDTO>("/users/me");
  }

  async getAllUsers(groupId?: number): Promise<UserDTO[]> {
    const params = groupId ? `?groupId=${groupId}` : "";
    return this.request<UserDTO[]>(`/users${params}`);
  }

  async createUser(data: UserDTO): Promise<UserDTO> {
    return this.request<UserDTO>("/users", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getUserBRSHistory(userId: number): Promise<any> {
    return this.request<any>(`/users/${userId}/brs-history`);
  }

  // Groups
  async getAllGroups(): Promise<GroupDTO[]> {
    return this.request<GroupDTO[]>("/groups");
  }

  async createGroup(data: GroupCreateRequest): Promise<GroupDTO> {
    return this.request<GroupDTO>("/groups", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getGroupById(id: number): Promise<GroupDTO> {
    return this.request<GroupDTO>(`/groups/${id}`);
  }

  async addGroupMember(groupId: number, userId: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/groups/${groupId}/members/${userId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...this.getAuthHeader(),
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(error || `HTTP error! status: ${response.status}`);
    }

    // Пустой ответ - это нормально для этого endpoint
    if (response.status === 200 || response.status === 204) {
      return;
    }

    // Если есть тело ответа, пытаемся распарсить
    const text = await response.text();
    if (text) {
      try {
        return JSON.parse(text);
      } catch {
        // Если не JSON, просто возвращаем
        return;
      }
    }
  }

  async removeGroupMember(groupId: number, userId: number): Promise<void> {
    return this.request<void>(`/groups/${groupId}/members/${userId}`, {
      method: "DELETE",
    });
  }

  // Projects
  async getUserProjects(): Promise<ProjectDTO[]> {
    return this.request<ProjectDTO[]>("/projects");
  }

  async createProject(data: ProjectDTO): Promise<ProjectDTO> {
    return this.request<ProjectDTO>("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateProject(id: number, data: ProjectDTO): Promise<ProjectDTO> {
    return this.request<ProjectDTO>(`/projects/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async getProjectMembers(projectId: number): Promise<UserDTO[]> {
    return this.request<UserDTO[]>(`/projects/${projectId}/members`);
  }

  async addProjectMember(
    projectId: number,
    data: ProjectMemberAddRequest
  ): Promise<ProjectMemberDTO> {
    return this.request<ProjectMemberDTO>(`/projects/${projectId}/members`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async removeProjectMember(projectId: number, userId: number): Promise<void> {
    return this.request<void>(`/projects/${projectId}/members/${userId}`, {
      method: "DELETE",
    });
  }

  // Tasks
  async getTasks(params?: {
    projectId?: number;
    assigneeId?: number;
    status?: string;
  }): Promise<TaskDTO[]> {
    const searchParams = new URLSearchParams();
    if (params?.projectId) searchParams.append("projectId", params.projectId.toString());
    if (params?.assigneeId) searchParams.append("assigneeId", params.assigneeId.toString());
    if (params?.status) searchParams.append("status", params.status);
    
    const query = searchParams.toString();
    return this.request<TaskDTO[]>(`/tasks${query ? `?${query}` : ""}`);
  }

  async getTaskById(id: number): Promise<TaskDTO> {
    return this.request<TaskDTO>(`/tasks/${id}`);
  }

  async createTask(data: TaskDTO): Promise<TaskDTO> {
    return this.request<TaskDTO>("/tasks", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateTaskStatus(
    id: number,
    data: TaskStatusUpdateRequest
  ): Promise<TaskDTO> {
    return this.request<TaskDTO>(`/tasks/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async rateTask(id: number, data: TaskRateRequest): Promise<any> {
    return this.request<any>(`/tasks/${id}/rate`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async getExecutionCards(taskId: number): Promise<ExecutionCardDTO[]> {
    return this.request<ExecutionCardDTO[]>(`/tasks/${taskId}/execution-cards`);
  }

  async addExecutionCard(
    taskId: number,
    data: ExecutionCardCreateRequest
  ): Promise<ExecutionCardDTO> {
    return this.request<ExecutionCardDTO>(`/tasks/${taskId}/execution-cards`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Reports
  async getPerformanceReport(): Promise<Record<string, any>> {
    return this.request<Record<string, any>>("/reports/performance");
  }
}

export const apiClient = new ApiClient();
