import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { TaskStatus, TaskPriority, TaskResolution } from "@/types/api";

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

interface PriorityBadgeProps {
  priority: TaskPriority;
  className?: string;
}

interface ResolutionBadgeProps {
  resolution: TaskResolution;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants: Record<TaskStatus, { label: string; className: string }> = {
    NEW: { label: "Новое", className: "bg-muted text-muted-foreground" },
    IN_DISCUSSION: {
      label: "Обсуждение",
      className: "bg-accent text-accent-foreground",
    },
    IN_PROGRESS: {
      label: "В процессе",
      className: "bg-primary text-primary-foreground",
    },
    CLOSED: { label: "Закрыто", className: "bg-secondary text-secondary-foreground" },
  };

  const variant = variants[status];

  return (
    <Badge className={cn(variant.className, className)} variant="outline">
      {variant.label}
    </Badge>
  );
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const variants: Record<TaskPriority, { label: string; className: string }> = {
    URGENT: {
      label: "Экстренное",
      className: "bg-destructive text-destructive-foreground border-destructive",
    },
    HIGH: {
      label: "Высокий",
      className: "bg-warning text-warning-foreground border-warning",
    },
    MEDIUM: {
      label: "Средний",
      className: "bg-primary/20 text-primary border-primary/30",
    },
    LOW: {
      label: "Низкий",
      className: "bg-muted text-muted-foreground border-border",
    },
  };

  const variant = variants[priority];

  return (
    <Badge className={cn(variant.className, className)} variant="outline">
      {variant.label}
    </Badge>
  );
}

export function ResolutionBadge({ resolution, className }: ResolutionBadgeProps) {
  const variants: Record<TaskResolution, { label: string; className: string }> = {
    COMPLETED: {
      label: "Выполнено",
      className: "bg-success text-success-foreground border-success",
    },
    COMPLETED_LATE: {
      label: "Выполнено не в срок",
      className: "bg-warning text-warning-foreground border-warning",
    },
    NOT_COMPLETED: {
      label: "Не выполнено",
      className: "bg-destructive text-destructive-foreground border-destructive",
    },
  };

  const variant = variants[resolution];

  return (
    <Badge className={cn(variant.className, className)} variant="outline">
      {variant.label}
    </Badge>
  );
}
