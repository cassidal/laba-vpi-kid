import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import type { ProjectDTO, UserDTO, TaskPriority } from "@/types/api";
import { Calendar } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  preselectedProjectId?: number;
  projectTeamMembers?: UserDTO[];
}

export function CreateTaskDialog({
  open,
  onOpenChange,
  onSuccess,
  preselectedProjectId,
  projectTeamMembers,
}: CreateTaskDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState<string>(preselectedProjectId?.toString() || "none");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [deadline, setDeadline] = useState("");
  const [brsValue, setBrsValue] = useState("");
  const [selectedAssignees, setSelectedAssignees] = useState<number[]>([]);
  
  const [projects, setProjects] = useState<ProjectDTO[]>([]);
  const [allUsers, setAllUsers] = useState<UserDTO[]>([]);
  const [availableUsers, setAvailableUsers] = useState<UserDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (preselectedProjectId) {
      setProjectId(preselectedProjectId.toString());
    }
  }, [preselectedProjectId]);

  useEffect(() => {
    if (open) {
      Promise.all([apiClient.getUserProjects(), apiClient.getAllUsers()])
        .then(([projectsData, usersData]) => {
          setProjects(projectsData);
          setAllUsers(usersData);
        })
        .catch((error) => {
          console.error("Failed to fetch data:", error);
        });
    }
  }, [open]);

  // Обновляем список доступных пользователей при изменении проекта
  useEffect(() => {
    if (projectId !== "none" && parseInt(projectId) === preselectedProjectId && projectTeamMembers) {
      // Если выбран проект и переданы участники, показываем только их
      setAvailableUsers(projectTeamMembers);
    } else if (projectId !== "none") {
      // Если выбран другой проект, пытаемся загрузить его участников
      const selectedProjectId = parseInt(projectId);
      apiClient
        .getProjectMembers(selectedProjectId)
        .then((members) => {
          setAvailableUsers(members);
        })
        .catch(() => {
          // Если API недоступен, показываем всех пользователей
          setAvailableUsers(allUsers);
        });
    } else {
      // Если проект не выбран, показываем всех
      setAvailableUsers(allUsers);
    }
  }, [projectId, allUsers, preselectedProjectId, projectTeamMembers]);

  const handleAssigneeToggle = (userId: number) => {
    setSelectedAssignees(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast({
        title: "Ошибка",
        description: "Название задачи обязательно",
        variant: "destructive",
      });
      return;
    }

    if (!brsValue || parseInt(brsValue) <= 0) {
      toast({
        title: "Ошибка",
        description: "Укажите корректное значение БРС",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const currentUser = await apiClient.getCurrentUser();

      await apiClient.createTask({
        id: 0,
        title: title.trim(),
        description: description.trim() || undefined,
        status: "NEW",
        priority,
        deadline: deadline || undefined,
        brsValue: parseInt(brsValue),
        projectId: projectId !== "none" ? parseInt(projectId) : undefined,
        authorId: currentUser.id,
        assigneeIds: selectedAssignees.length > 0 ? selectedAssignees : undefined,
      });

      toast({
        title: "Успешно",
        description: "Задача создана",
      });

      // Сброс формы
      setTitle("");
      setDescription("");
      if (!preselectedProjectId) {
        setProjectId("none");
      }
      setPriority("MEDIUM");
      setDeadline("");
      setBrsValue("");
      setSelectedAssignees([]);
      
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to create task:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Создать задачу</DialogTitle>
          <DialogDescription>
            Создание новой задачи в системе
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="task-title">
              Название задачи <span className="text-destructive">*</span>
            </Label>
            <Input
              id="task-title"
              placeholder="Например: Разработать API для модуля авторизации"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="task-description">Описание задачи</Label>
            <Textarea
              id="task-description"
              placeholder="Опишите детали задачи..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[100px]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="task-project">Проект</Label>
              <Select value={projectId} onValueChange={setProjectId} disabled={!!preselectedProjectId}>
                <SelectTrigger id="task-project">
                  <SelectValue placeholder="Выберите проект" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Без проекта</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id.toString()}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-priority">
                Приоритет <span className="text-destructive">*</span>
              </Label>
              <Select value={priority} onValueChange={(val) => setPriority(val as TaskPriority)}>
                <SelectTrigger id="task-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="URGENT">Экстренное</SelectItem>
                  <SelectItem value="HIGH">Высокий</SelectItem>
                  <SelectItem value="MEDIUM">Средний</SelectItem>
                  <SelectItem value="LOW">Низкий</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="task-deadline">Дедлайн</Label>
              <div className="relative">
                <Input
                  id="task-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="pl-10"
                />
                <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-brs">
                БРС баллы <span className="text-destructive">*</span>
              </Label>
              <Input
                id="task-brs"
                type="number"
                min="1"
                placeholder="Например: 50"
                value={brsValue}
                onChange={(e) => setBrsValue(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Исполнители</Label>
            <div className="border rounded-lg p-4 max-h-[200px] overflow-y-auto space-y-2">
              {availableUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-2">
                  {projectId !== "none"
                    ? "В команде проекта нет участников. Добавьте участников в проект."
                    : "Нет доступных пользователей"}
                </p>
              ) : (
                availableUsers.map((user) => (
                  <div key={user.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={`user-${user.id}`}
                      checked={selectedAssignees.includes(user.id)}
                      onCheckedChange={() => handleAssigneeToggle(user.id)}
                    />
                    <label
                      htmlFor={`user-${user.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                    >
                      {user.fullName} {user.position && `(${user.position})`}
                    </label>
                  </div>
                ))
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              {projectId !== "none"
                ? "Доступны только участники команды выбранного проекта"
                : "Выберите сотрудников для назначения на задачу"}
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Отмена
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Создание..." : "Создать задачу"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
