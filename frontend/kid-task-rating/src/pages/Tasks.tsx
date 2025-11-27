import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import type { TaskDTO } from "@/types/api";
import { StatusBadge, PriorityBadge } from "@/components/ui/status-badge";
import { Plus, Search } from "lucide-react";
import { CreateTaskDialog } from "@/components/dialogs/CreateTaskDialog";

export default function Tasks() {
  const [tasks, setTasks] = useState<TaskDTO[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<TaskDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);

  const fetchTasks = async () => {
    try {
      const data = await apiClient.getTasks();
      setTasks(data);
      setFilteredTasks(data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    let filtered = tasks;

    if (searchQuery) {
      filtered = filtered.filter(
        (task) =>
          task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          task.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((task) => task.status === statusFilter);
    }

    if (priorityFilter !== "all") {
      filtered = filtered.filter((task) => task.priority === priorityFilter);
    }

    setFilteredTasks(filtered);
  }, [searchQuery, statusFilter, priorityFilter, tasks]);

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
            <h1 className="text-3xl font-bold">Задачи</h1>
            <p className="text-muted-foreground mt-1">
              Управление и отслеживание задач
            </p>
          </div>
          <Button className="gap-2" onClick={() => setIsCreateTaskOpen(true)}>
            <Plus className="h-4 w-4" />
            Создать задачу
          </Button>
        </div>

        {/* Filters */}
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Поиск задач..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Статус" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все статусы</SelectItem>
                  <SelectItem value="NEW">Новое</SelectItem>
                  <SelectItem value="IN_DISCUSSION">Обсуждение</SelectItem>
                  <SelectItem value="IN_PROGRESS">В процессе</SelectItem>
                  <SelectItem value="CLOSED">Закрыто</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Приоритет" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все приоритеты</SelectItem>
                  <SelectItem value="URGENT">Экстренное</SelectItem>
                  <SelectItem value="HIGH">Высокий</SelectItem>
                  <SelectItem value="MEDIUM">Средний</SelectItem>
                  <SelectItem value="LOW">Низкий</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTasks.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground">
                  Задачи не найдены
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredTasks.map((task) => (
              <Link key={task.id} to={`/tasks/${task.id}`}>
                <Card className="shadow-card hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="truncate">{task.title}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                          {task.description}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="text-2xl font-bold text-primary">
                          {task.brsValue}
                        </div>
                        <div className="text-xs text-muted-foreground">БРС</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap items-center gap-3">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                      
                      {task.projectName && (
                        <span className="text-sm text-muted-foreground">
                          📁 {task.projectName}
                        </span>
                      )}
                      
                      {task.deadline && (
                        <span className="text-sm text-muted-foreground">
                          📅 {new Date(task.deadline).toLocaleDateString("ru-RU")}
                        </span>
                      )}
                      
                      {task.assigneeNames && task.assigneeNames.length > 0 && (
                        <span className="text-sm text-muted-foreground">
                          👤 {task.assigneeNames.join(", ")}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>

        <CreateTaskDialog
          open={isCreateTaskOpen}
          onOpenChange={setIsCreateTaskOpen}
          onSuccess={fetchTasks}
        />
      </div>
    </AppLayout>
  );
}
