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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import type { GroupDTO, UserDTO } from "@/types/api";

interface CreateGroupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function CreateGroupDialog({
  open,
  onOpenChange,
  onSuccess,
}: CreateGroupDialogProps) {
  const [name, setName] = useState("");
  const [leaderId, setLeaderId] = useState<string>("none");
  const [parentGroupId, setParentGroupId] = useState<string>("none");
  const [users, setUsers] = useState<UserDTO[]>([]);
  const [groups, setGroups] = useState<GroupDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open) {
      Promise.all([apiClient.getAllUsers(), apiClient.getAllGroups()])
        .then(([usersData, groupsData]) => {
          setUsers(usersData);
          setGroups(groupsData);
        })
        .catch((error) => {
          console.error("Failed to fetch data:", error);
        });
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({
        title: "Ошибка",
        description: "Название группы обязательно",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      await apiClient.createGroup({
        name: name.trim(),
        leaderId: leaderId !== "none" ? parseInt(leaderId) : undefined,
        parentGroupId: parentGroupId !== "none" ? parseInt(parentGroupId) : undefined,
      });

      toast({
        title: "Успешно",
        description: "Группа создана",
      });

      setName("");
      setLeaderId("none");
      setParentGroupId("none");
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error("Failed to create group:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Создать группу</DialogTitle>
          <DialogDescription>
            Создание нового отдела или группы в организации
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">
              Название группы <span className="text-destructive">*</span>
            </Label>
            <Input
              id="group-name"
              placeholder="Например: Отдел разработки"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={255}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-leader">Руководитель группы</Label>
            <Select value={leaderId} onValueChange={setLeaderId}>
              <SelectTrigger id="group-leader">
                <SelectValue placeholder="Выберите руководителя (необязательно)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Не указан</SelectItem>
                {users.map((user) => (
                  <SelectItem key={user.id} value={user.id.toString()}>
                    {user.fullName} {user.position && `(${user.position})`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="parent-group">Родительская группа</Label>
            <Select value={parentGroupId} onValueChange={setParentGroupId}>
              <SelectTrigger id="parent-group">
                <SelectValue placeholder="Выберите родительскую группу (необязательно)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Нет родительской группы</SelectItem>
                {groups.map((group) => (
                  <SelectItem key={group.id} value={group.id.toString()}>
                    {group.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Укажите вышестоящую группу для создания иерархической структуры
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
              {isLoading ? "Создание..." : "Создать группу"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
