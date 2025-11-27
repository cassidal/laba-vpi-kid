import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiClient } from "@/lib/api";
import type { UserDTO, TaskDTO } from "@/types/api";
import { Award, CheckCircle, Clock, TrendingUp } from "lucide-react";
import { StatusBadge, PriorityBadge } from "@/components/ui/status-badge";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const [user, setUser] = useState<UserDTO | null>(null);
  const [tasks, setTasks] = useState<TaskDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [userData, tasksData] = await Promise.all([
          apiClient.getCurrentUser(),
          apiClient.getTasks(),
        ]);
        setUser(userData);
        setTasks(tasksData);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </AppLayout>
    );
  }

  const myTasks = tasks.filter((task) =>
    task.assigneeIds?.includes(user?.id || 0)
  );
  const activeTasks = myTasks.filter((task) => task.status !== "CLOSED");
  const completedTasks = myTasks.filter((task) => task.status === "CLOSED");


  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Дашборд</h1>
          <p className="text-muted-foreground mt-1">
            Добро пожаловать, {user?.fullName}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Текущий БРС</CardTitle>
              <Award className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{user?.brs || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Баллы рейтинговой системы
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Активные задачи</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeTasks.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Требуют внимания
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Выполнено задач
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedTasks.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                За текущий период
              </p>
            </CardContent>
          </Card>

        </div>

        {/* Recent Tasks */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Мои задачи</CardTitle>
            <CardDescription>
              Последние назначенные вам задачи
            </CardDescription>
          </CardHeader>
          <CardContent>
            {activeTasks.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                У вас нет активных задач
              </p>
            ) : (
              <div className="space-y-4">
                {activeTasks.slice(0, 5).map((task) => (
                  <Link key={task.id} to={`/tasks/${task.id}`}>
                    <div className="flex items-start gap-4 p-4 rounded-lg border border-border hover:bg-accent transition-colors">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate">{task.title}</h3>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                          {task.description}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <StatusBadge status={task.status} />
                          <PriorityBadge priority={task.priority} />
                          {task.deadline && (
                            <span className="text-xs text-muted-foreground">
                              Срок: {new Date(task.deadline).toLocaleDateString("ru-RU")}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary">
                          {task.brsValue}
                        </div>
                        <div className="text-xs text-muted-foreground">БРС</div>
                      </div>
                    </div>
                  </Link>
                ))}
                
                {activeTasks.length > 5 && (
                  <div className="text-center pt-2">
                    <Link to="/tasks">
                      <Button variant="outline">Посмотреть все задачи</Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
