import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GripVertical } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  isDragged: boolean;
  className?: string;
}

const priorityClasses: Record<string, string> = {
  A: 'bg-destructive/10 border-destructive hover:bg-destructive/20',
  B: 'bg-primary/10 border-primary hover:bg-primary/20',
  C: 'bg-accent/10 border-accent hover:bg-accent/20',
  D: 'bg-secondary border-border hover:bg-secondary/80',
  E: 'bg-muted/50 border-muted-foreground hover:bg-muted',
};


export function TaskCard({ task, onDragStart, onDragEnd, isDragged, className }: TaskCardProps) {
  const colorClass = task.priority ? priorityClasses[task.priority] : 'bg-card border-border hover:bg-muted';

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      className={cn(
        "p-2 rounded-lg border flex items-center gap-2 cursor-grab active:cursor-grabbing transition-all",
        colorClass,
        isDragged ? 'opacity-30 scale-105 shadow-2xl' : 'opacity-100',
        className,
      )}
    >
        <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
        <div className="flex-grow text-sm font-medium truncate">
          <p className="font-semibold">{task.content}</p>
          <p className="text-xs text-muted-foreground">{task.duration || 60} minutes</p>
        </div>
    </div>
  );
}
