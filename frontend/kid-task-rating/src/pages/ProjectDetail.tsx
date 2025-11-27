import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/lib/api";
import type { ProjectDTO, TaskDTO, UserDTO } from "@/types/api";
import { ArrowLeft, Calendar, Users, ListTodo, Plus, UserPlus, X } from "lucide-react";
import { StatusBadge, PriorityBadge, ResolutionBadge } from "@/components/ui/status-badge";
import { CreateTaskDialog } from "@/components/dialogs/CreateTaskDialog";
import { AddProjectMemberDialog } from "@/components/dialogs/AddProjectMemberDialog";
import { toast } from "@/hooks/use-toast";

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<ProjectDTO | null>(null);
  const [tasks, setTasks] = useState<TaskDTO[]>([]);
  const [teamMembers, setTeamMembers] = useState<UserDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  useEffect(() => {
    if (id) {
      fetchProjectData();
    }
  }, [id]);

  const fetchProjectData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const projectId = parseInt(id);
      
      // Получаем задачи проекта
      const tasksData = await apiClient.getTasks({ projectId });
      setTasks(tasksData);

      // Пытаемся получить участников проекта через API
      try {
        const membersData = await apiClient.getProjectMembers(projectId);
        setTeamMembers(membersData);
      } catch (error) {
        // Если API недоступен, извлекаем уникальных участников из задач
        const uniqueUserIds = new Set<number>();
        tasksData.forEach(task => {
          task.assigneeIds?.forEach(assigneeId => uniqueUserIds.add(assigneeId));
          uniqueUserIds.add(task.authorId);
        });

        // Получаем всех пользователей и фильтруем участников
        const allUsers = await apiClient.getAllUsers();
        const members = allUsers.filter(user => uniqueUserIds.has(user.id));
        setTeamMembers(members);
      }

      // Получаем детали проекта из списка проектов
      const projects = await apiClient.getUserProjects();
      const projectData = projects.find(p => p.id === projectId);
      if (projectData) {
        setProject(projectData);
      }
    } catch (error) {
      console.error("Failed to fetch project data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!project) return;

    try {
      await apiClient.removeProjectMember(project.id, userId);
      toast({
        title: "Успешно",
        description: "Участник удален из проекта",
      });
      fetchProjectData();
    } catch (error) {
      console.error("Failed to remove member:", error);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </AppLayout>
    );
  }

  if (!project) {
    return (
      <AppLayout>
        <div className="flex flex-col items-center justify-center h-64 gap-4">
          <p className="text-muted-foreground">Проект не найден</p>
          <Button onClick={() => navigate("/projects")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Вернуться к проектам
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate("/projects")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold">{project.name}</h1>
            {project.description && (
              <p className="text-muted-foreground mt-1">{project.description}</p>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Дедлайн
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {project.deadline
                  ? new Date(project.deadline).toLocaleDateString("ru-RU")
                  : "Не указан"}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Команда
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{teamMembers.length}</p>
              <p className="text-sm text-muted-foreground">участников</p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <ListTodo className="h-4 w-4" />
                Задачи
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{tasks.length}</p>
              <p className="text-sm text-muted-foreground">
                {tasks.filter(t => t.status === "CLOSED").length} завершено
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Команда */}
        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Состав команды</CardTitle>
                <CardDescription>Участники проекта</CardDescription>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => setIsAddMemberOpen(true)}
              >
                <UserPlus className="h-4 w-4" />
                Добавить
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {teamMembers.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">
                Нет участников
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {teamMembers.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{member.fullName}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {member.position || "Без должности"}
                      </p>
                    </div>
                    <Badge variant="secondary">{member.brs} БРС</Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleRemoveMember(member.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Задачи */}
        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Задачи проекта</CardTitle>
                <CardDescription>Список всех задач</CardDescription>
              </div>
              <Button onClick={() => setIsCreateTaskOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Создать задачу
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Задач пока нет
              </p>
            ) : (
              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                    className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium truncate mb-2">{task.title}</h4>
                        {task.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                            {task.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          <StatusBadge status={task.status} />
                          <PriorityBadge priority={task.priority} />
                          {task.resolution && <ResolutionBadge resolution={task.resolution} />}
                          <Badge variant="outline">{task.brsValue} БРС</Badge>
                        </div>
                      </div>
                      {task.deadline && (
                        <div className="text-sm text-muted-foreground whitespace-nowrap">
                          {new Date(task.deadline).toLocaleDateString("ru-RU")}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <CreateTaskDialog
          open={isCreateTaskOpen}
          onOpenChange={setIsCreateTaskOpen}
          onSuccess={fetchProjectData}
          preselectedProjectId={project.id}
          projectTeamMembers={teamMembers}
        />

        <AddProjectMemberDialog
          open={isAddMemberOpen}
          onOpenChange={setIsAddMemberOpen}
          onSuccess={fetchProjectData}
          projectId={project.id}
          existingMemberIds={teamMembers.map((m) => m.id)}
        />
      </div>
    </AppLayout>
  );
}
