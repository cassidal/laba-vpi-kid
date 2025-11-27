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
import { Calendar } from "lucide-react";
import type { GroupDTO } from "@/types/api";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateProjectDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateProjectDialogProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [groupId, setGroupId] = useState<number | undefined>(undefined);
  const [groups, setGroups] = useState<GroupDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(false);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        setLoadingGroups(true);
        const data = await apiClient.getAllGroups();
        setGroups(data);
      } catch (error) {
        console.error("Failed to fetch groups:", error);
      } finally {
        setLoadingGroups(false);
      }
    };
    fetchGroups();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({
        title: "Ошибка",
        description: "Название проекта обязательно",
        variant: "destructive",
      });
      return;
    }

    if (!groupId) {
      toast({
        title: "Ошибка",
        description: "Необходимо выбрать группу",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Получаем текущего пользователя для authorId
      const currentUser = await apiClient.getCurrentUser();

      await apiClient.createProject({
        id: 0, // Будет установлен сервером
        name: name.trim(),
        description: description.trim() || undefined,
        deadline: deadline || undefined,
        authorId: currentUser.id,
        groupId: groupId,
      });

      toast({
        title: "Успешно",
        description: "Проект создан",
      });

      setName("");
      setDescription("");
      setDeadline("");
      setGroupId(undefined);
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to create project:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Создать проект</DialogTitle>
          <DialogDescription>
            Создание нового проекта в системе
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project-name">
              Название проекта <span className="text-destructive">*</span>
            </Label>
            <Input
              id="project-name"
              placeholder="Например: Разработка мобильного приложения"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-group">
              Группа <span className="text-destructive">*</span>
            </Label>
            <Select
              value={groupId?.toString() || ""}
              onValueChange={(value) => setGroupId(parseInt(value))}
              disabled={loadingGroups}
            >
              <SelectTrigger id="project-group">
                <SelectValue placeholder="Выберите группу" />
              </SelectTrigger>
              <SelectContent>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id.toString()}>
                    {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-description">Описание проекта</Label>
            <Textarea
              id="project-description"
              placeholder="Опишите цели и задачи проекта..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-[120px]"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="project-deadline">Дедлайн проекта</Label>
            <div className="relative">
              <Input
                id="project-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="pl-10"
              />
              <Calendar className="absolute left-3 top-3 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
            <p className="text-xs text-muted-foreground">
              Укажите планируемую дату завершения проекта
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
              {isLoading ? "Создание..." : "Создать проект"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
