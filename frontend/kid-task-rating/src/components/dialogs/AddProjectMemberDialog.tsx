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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import type { UserDTO } from "@/types/api";

interface AddProjectMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
  projectId: number;
  existingMemberIds: number[];
}

export function AddProjectMemberDialog({
  open,
  onOpenChange,
  onSuccess,
  projectId,
  existingMemberIds,
}: AddProjectMemberDialogProps) {
  const [selectedUserId, setSelectedUserId] = useState<string>("none");
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      apiClient
        .getAllUsers()
        .then((usersData) => {
          // Фильтруем пользователей, которые уже в команде
          const availableUsers = usersData.filter(
            (user) => !existingMemberIds.includes(user.id)
          );
          setUsers(availableUsers);
        })
        .catch((error) => {
          console.error("Failed to fetch users:", error);
        });
    }
  }, [open, existingMemberIds]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedUserId === "none") {
      toast({
        title: "Ошибка",
        description: "Выберите участника",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await apiClient.addProjectMember(projectId, {
        userId: parseInt(selectedUserId),
      });

      toast({
        title: "Успешно",
        description: "Участник добавлен в проект",
      });

      setSelectedUserId("none");
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to add project member:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Добавить участника в проект</DialogTitle>
          <DialogDescription>
            Выберите сотрудника для добавления в команду проекта
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="member-select">
              Сотрудник <span className="text-destructive">*</span>
            </Label>
            <Select value={selectedUserId} onValueChange={setSelectedUserId}>
              <SelectTrigger id="member-select">
                <SelectValue placeholder="Выберите сотрудника" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Выберите сотрудника</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.fullName} {user.position && `(${user.position})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {users.length === 0 && (
              <p className="text-xs text-muted-foreground">
                Все доступные сотрудники уже добавлены в проект
              </p>
            )}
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
            <Button type="submit" disabled={isLoading || users.length === 0}>
              {isLoading ? "Добавление..." : "Добавить"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
