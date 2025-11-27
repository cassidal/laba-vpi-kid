import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiClient } from "@/lib/api";
import type { TaskDTO, ExecutionCardDTO } from "@/types/api";
import { StatusBadge, PriorityBadge, ResolutionBadge } from "@/components/ui/status-badge";
import { ArrowLeft, Calendar, User, Award, FileText, Clock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [task, setTask] = useState<TaskDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionCards, setExecutionCards] = useState<ExecutionCardDTO[]>([]);
  const [currentUser, setCurrentUser] = useState<{ id: number } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      
      try {
        const [taskData, cardsData, userData] = await Promise.all([
          apiClient.getTaskById(parseInt(id)),
          apiClient.getExecutionCards(parseInt(id)),
          apiClient.getCurrentUser(),
        ]);
        setTask(taskData);
        setExecutionCards(cardsData);
        setCurrentUser({ id: userData.id });
      } catch (error) {
        console.error("Failed to fetch data:", error);
        toast({
          title: "Ошибка",
          description: "Не удалось загрузить данные",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    if (!task) return;

    setIsSubmitting(true);
    try {
      // Если задача закрывается, автоматически устанавливаем resolution COMPLETED
      const request: any = {
        status: newStatus as any,
      };
      
      if (newStatus === "CLOSED" && !task.resolution) {
        request.resolution = "COMPLETED";
      }
      
      const updatedTask = await apiClient.updateTaskStatus(task.id, request);
      setTask(updatedTask);
      toast({
        title: "Успешно",
        description: newStatus === "CLOSED" 
          ? "Задача закрыта, BRS начислен исполнителям"
          : "Статус задачи обновлен",
      });
    } catch (error) {
      console.error("Failed to update status:", error);
      toast({
        title: "Ошибка",
        description: "Не удалось обновить статус задачи",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddComment = async () => {
    if (!task || !comment.trim()) return;

    setIsSubmitting(true);
    try {
      await apiClient.addExecutionCard(task.id, {
        description: comment,
      });
      setComment("");
      
      // Обновляем список карточек
      const cards = await apiClient.getExecutionCards(task.id);
      setExecutionCards(cards);
      
      toast({
        title: "Успешно",
        description: "Карточка исполнения добавлена",
      });
    } catch (error) {
      console.error("Failed to add execution card:", error);
      toast({
        title: "Ошибка",
        description: "Не удалось добавить карточку исполнения",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Проверяем, является ли текущий пользователь исполнителем
  const isAssignee = task && currentUser && task.assigneeIds?.includes(currentUser.id);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Загрузка...</p>
        </div>
      </AppLayout>
    );
  }

  if (!task) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-muted-foreground">Задача не найдена</p>
          <Button className="mt-4" onClick={() => navigate("/tasks")}>
            Вернуться к задачам
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <Button
          variant="ghost"
          className="gap-2"
          onClick={() => navigate("/tasks")}
        >
          <ArrowLeft className="h-4 w-4" />
          Назад к задачам
        </Button>

        <Card className="shadow-card">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <CardTitle className="text-2xl">{task.title}</CardTitle>
                <CardDescription className="mt-2">
                  {task.description}
                </CardDescription>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-3xl font-bold text-primary">
                  {task.brsValue}
                </div>
                <div className="text-xs text-muted-foreground">БРС</div>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Status and Priority */}
            <div className="flex flex-wrap gap-3">
              <StatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
              {task.resolution && <ResolutionBadge resolution={task.resolution} />}
            </div>

            {/* Details Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              {task.projectName && (
                <div className="flex items-center gap-2 text-sm">
                  <Award className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Проект:</span>
                  <span className="font-medium">{task.projectName}</span>
                </div>
              )}

              {task.deadline && (
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Дедлайн:</span>
                  <span className="font-medium">
                    {new Date(task.deadline).toLocaleDateString("ru-RU")}
                  </span>
                </div>
              )}

              {task.authorName && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Автор:</span>
                  <span className="font-medium">{task.authorName}</span>
                </div>
              )}

              {task.assigneeNames && task.assigneeNames.length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Исполнители:</span>
                  <span className="font-medium">
                    {task.assigneeNames.join(", ")}
                  </span>
                </div>
              )}
            </div>

            {/* Status Change */}
            {task.status !== "CLOSED" && (
              <div className="border-t pt-6">
                <label className="text-sm font-medium mb-2 block">
                  Изменить статус
                </label>
                <Select
                  value={task.status}
                  onValueChange={handleStatusChange}
                  disabled={isSubmitting}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NEW">Новое</SelectItem>
                    <SelectItem value="IN_DISCUSSION">Обсуждение</SelectItem>
                    <SelectItem value="IN_PROGRESS">В процессе</SelectItem>
                    <SelectItem value="CLOSED">Закрыто</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Execution Cards */}
            <div className="border-t pt-6">
              <div className="flex items-center gap-2 mb-4">
                <FileText className="h-5 w-5 text-muted-foreground" />
                <h3 className="text-lg font-semibold">Карточки исполнения</h3>
                <span className="text-sm text-muted-foreground">
                  ({executionCards.length})
                </span>
              </div>

              {executionCards.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  Карточки исполнения отсутствуют
                </p>
              ) : (
                <div className="space-y-3 mb-6">
                  {executionCards.map((card) => (
                    <Card key={card.id} className="shadow-sm">
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">
                              {card.authorName}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            {new Date(card.createDate).toLocaleString("ru-RU")}
                          </div>
                        </div>
                        {card.description && (
                          <p className="text-sm text-foreground whitespace-pre-wrap">
                            {card.description}
                          </p>
                        )}
                        {card.fileUrl && (
                          <a
                            href={card.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-primary hover:underline mt-2 inline-block"
                          >
                            Открыть файл
                          </a>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Add Execution Card - только для исполнителей */}
              {isAssignee && task.status !== "CLOSED" && (
                <>
                  <Separator className="my-4" />
                  <label className="text-sm font-medium mb-2 block">
                    Добавить карточку исполнения
                  </label>
                  <Textarea
                    placeholder="Опишите проделанную работу..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className="min-h-[100px]"
                  />
                  <Button
                    onClick={handleAddComment}
                    disabled={!comment.trim() || isSubmitting}
                    className="mt-3"
                  >
                    {isSubmitting ? "Отправка..." : "Добавить карточку"}
                  </Button>
                </>
              )}
              {!isAssignee && task.status !== "CLOSED" && (
                <p className="text-sm text-muted-foreground text-center py-2">
                  Только исполнители могут добавлять карточки исполнения
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
