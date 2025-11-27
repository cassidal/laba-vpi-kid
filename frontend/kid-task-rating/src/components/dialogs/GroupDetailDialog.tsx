import { useEffect, useState } from "react";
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
import type { GroupDTO, UserDTO } from "@/types/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, FolderKanban, User, Plus, X } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface GroupDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: number | null;
}

export function GroupDetailDialog({
  open,
  onOpenChange,
  groupId,
}: GroupDetailDialogProps) {
  const [group, setGroup] = useState<GroupDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<UserDTO[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>("none");
  const [isAddingMember, setIsAddingMember] = useState(false);

  useEffect(() => {
    if (open && groupId) {
      fetchGroupDetails();
    } else {
      setGroup(null);
    }
  }, [open, groupId]);

  const fetchGroupDetails = async () => {
    if (!groupId) return;
    try {
      setLoading(true);
      const data = await apiClient.getGroupById(groupId);
      setGroup(data);
    } catch (error) {
      console.error("Failed to fetch group details:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableUsers = async () => {
    try {
      const allUsers = await apiClient.getAllUsers();
      const memberIds = group?.members?.map(m => m.id) || [];
      const available = allUsers.filter(user => !memberIds.includes(user.id));
      setAvailableUsers(available);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    }
  };

  const handleAddMember = async () => {
    if (!groupId || selectedUserId === "none") return;

    setIsAddingMember(true);
    try {
      await apiClient.addGroupMember(groupId, parseInt(selectedUserId));
      toast({
        title: "Успешно",
        description: "Участник добавлен в группу",
      });
      setSelectedUserId("none");
      setIsAddMemberOpen(false);
      fetchGroupDetails();
    } catch (error) {
      console.error("Failed to add member:", error);
      toast({
        title: "Ошибка",
        description: "Не удалось добавить участника",
        variant: "destructive",
      });
    } finally {
      setIsAddingMember(false);
    }
  };

  const handleRemoveMember = async (userId: number) => {
    if (!groupId) return;

    try {
      await apiClient.removeGroupMember(groupId, userId);
      toast({
        title: "Успешно",
        description: "Участник удален из группы",
      });
      fetchGroupDetails();
    } catch (error) {
      console.error("Failed to remove member:", error);
      toast({
        title: "Ошибка",
        description: "Не удалось удалить участника",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (isAddMemberOpen) {
      fetchAvailableUsers();
    }
  }, [isAddMemberOpen]);

  if (!groupId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {loading ? "Загрузка..." : group?.name || "Группа"}
          </DialogTitle>
          <DialogDescription>
            Детальная информация о группе, участниках и проектах
          </DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-muted-foreground">Загрузка...</p>
          </div>
        ) : group ? (
          <div className="space-y-4">
            {group.leaderName && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>Руководитель: {group.leaderName}</span>
              </div>
            )}

            <Tabs defaultValue="members" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="members" className="gap-2">
                  <Users className="h-4 w-4" />
                  Участники ({group.members?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="projects" className="gap-2">
                  <FolderKanban className="h-4 w-4" />
                  Проекты ({group.projects?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="members" className="space-y-2">
                <div className="flex justify-end mb-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsAddMemberOpen(true)}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Добавить участника
                  </Button>
                </div>
                {!group.members || group.members.length === 0 ? (
                  <Card>
                    <CardContent className="py-8">
                      <p className="text-center text-muted-foreground">
                        Участники не найдены
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-3">
                    {group.members.map((member) => (
                      <Card key={member.id} className="shadow-sm">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-base">
                                {member.fullName}
                              </CardTitle>
                              {member.position && (
                                <CardDescription className="mt-1">
                                  {member.position}
                                </CardDescription>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary">
                                BRS: {member.brs || 0}
                              </Badge>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleRemoveMember(member.id)}
                                className="h-8 w-8 p-0"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="projects" className="space-y-2">
                {!group.projects || group.projects.length === 0 ? (
                  <Card>
                    <CardContent className="py-8">
                      <p className="text-center text-muted-foreground">
                        Проекты не найдены
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-3">
                    {group.projects.map((project) => (
                      <Card key={project.id} className="shadow-sm">
                        <CardHeader className="pb-3">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <CardTitle className="text-base">
                                {project.name}
                              </CardTitle>
                              {project.description && (
                                <CardDescription className="mt-1 line-clamp-2">
                                  {project.description}
                                </CardDescription>
                              )}
                              {project.deadline && (
                                <CardDescription className="mt-1 text-xs">
                                  Дедлайн: {new Date(project.deadline).toLocaleDateString("ru-RU")}
                                </CardDescription>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        ) : null}

        {/* Dialog for adding member */}
        <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Добавить участника в группу</DialogTitle>
              <DialogDescription>
                Выберите сотрудника для добавления в группу
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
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
                    {availableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.fullName} {user.position && `(${user.position})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {availableUsers.length === 0 && (
                  <p className="text-xs text-muted-foreground">
                    Все доступные сотрудники уже добавлены в группу
                  </p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddMemberOpen(false)}
                disabled={isAddingMember}
              >
                Отмена
              </Button>
              <Button
                onClick={handleAddMember}
                disabled={selectedUserId === "none" || isAddingMember}
              >
                {isAddingMember ? "Добавление..." : "Добавить"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
}

