import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import type { GroupDTO } from "@/types/api";
import { Plus, Users as UsersIcon } from "lucide-react";
import { CreateGroupDialog } from "@/components/dialogs/CreateGroupDialog";
import { GroupDetailDialog } from "@/components/dialogs/GroupDetailDialog";

export default function Groups() {
  const [groups, setGroups] = useState<GroupDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);

  const fetchGroups = async () => {
    try {
      setLoading(true);
      const data = await apiClient.getAllGroups();
      setGroups(data);
    } catch (error) {
      console.error("Failed to fetch groups:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateSuccess = () => {
    fetchGroups();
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

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Группы и отделы</h1>
            <p className="text-muted-foreground mt-1">
              Организационная структура компании
            </p>
          </div>
          <Button className="gap-2" onClick={() => setIsCreateDialogOpen(true)}>
            <Plus className="h-4 w-4" />
            Создать группу
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {groups.length === 0 ? (
            <Card className="shadow-card col-span-full">
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground">
                  Группы не найдены
                </p>
              </CardContent>
            </Card>
          ) : (
            groups.map((group) => (
              <Card 
                key={group.id} 
                className="shadow-card hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => {
                  setSelectedGroupId(group.id);
                  setIsDetailDialogOpen(true);
                }}
              >
                <CardHeader>
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <UsersIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="truncate">{group.name}</CardTitle>
                      {group.leaderName && (
                        <CardDescription className="mt-1">
                          Руководитель: {group.leaderName}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {group.parentGroupId && (
                    <div className="text-sm text-muted-foreground">
                      Подразделение вышестоящей группы
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <CreateGroupDialog
          open={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
          onSuccess={handleCreateSuccess}
        />

        <GroupDetailDialog
          open={isDetailDialogOpen}
          onOpenChange={setIsDetailDialogOpen}
          groupId={selectedGroupId}
        />
      </div>
    </AppLayout>
  );
}
