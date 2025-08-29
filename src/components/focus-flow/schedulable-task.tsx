"use client"

import { useState } from 'react';
import type { Task } from '@/lib/types';
import { cn } from '@/lib/utils';
import { GripVertical, Check, X } from 'lucide-react';
import { Input } from '../ui/input';
import { Button } from '../ui/button';

interface SchedulableTaskProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  isDragged: boolean;
  onUpdateTask: (task: Task) => void;
}

const priorityClasses: Record<string, string> = {
  A: 'bg-destructive/10 border-destructive hover:bg-destructive/20',
  B: 'bg-primary/10 border-primary hover:bg-primary/20',
  C: 'bg-accent/10 border-accent hover:bg-accent/20',
  D: 'bg-secondary border-border hover:bg-secondary/80',
  E: 'bg-muted/50 border-muted-foreground hover:bg-muted',
};


export function SchedulableTask({ task, onDragStart, onDragEnd, isDragged, onUpdateTask }: SchedulableTaskProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [duration, setDuration] = useState(task.duration || 60);

  const colorClass = task.priority ? priorityClasses[task.priority] : 'bg-card border-border hover:bg-muted';

  const handleUpdate = () => {
    onUpdateTask({ ...task, duration });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDuration(task.duration || 60);
    setIsEditing(false);
  };

  return (
    <div
      draggable={!isEditing}
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      className={cn(
        "p-2 rounded-lg border flex flex-col gap-2 transition-all",
        colorClass,
        isDragged ? 'opacity-30 scale-105 shadow-2xl' : 'opacity-100',
        isEditing ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'
      )}
    >
        <div className="flex items-center gap-2">
            <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0" aria-hidden="true" />
            <p className="flex-grow text-sm font-medium truncate">{task.content}</p>
            <Button size="sm" variant="ghost" onClick={() => setIsEditing(!isEditing)} className="text-xs h-auto py-0.5 px-1.5">
                {task.duration} min
            </Button>
        </div>
        {isEditing && (
             <div className="flex items-center gap-2 pl-7">
                <Input 
                  type="number" 
                  value={duration} 
                  onChange={(e) => setDuration(parseInt(e.target.value))} 
                  className="h-8 text-sm"
                  min="15"
                  step="15"
                  autoFocus
                  onKeyDown={(e) => e.key === 'Enter' && handleUpdate()}
                />
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleUpdate}><Check className="h-4 w-4 text-green-500" /></Button>
                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={handleCancel}><X className="h-4 w-4 text-red-500" /></Button>
          </div>
        )}
    </div>
  );
}
