"use client"

import type { Task } from '@/lib/types';
import { SchedulableTask } from './schedulable-task';
import { cn } from '@/lib/utils';

interface CalendarSlotProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  draggedTaskId: string | null;
  style: React.CSSProperties;
  onUpdateTask: (task: Task) => void;
}

export function CalendarSlot({ task, onDragStart, onDragEnd, draggedTaskId, style, onUpdateTask }: CalendarSlotProps) {
  const height = task.duration || 60; // 1px per minute
  
  return (
    <div 
      className="absolute w-full"
      style={{ ...style, height: `${height}px`}}
    >
      <div className={cn("p-1 h-full")}>
        <div className="h-full">
            <SchedulableTask 
              task={task} 
              onDragStart={onDragStart} 
              onDragEnd={onDragEnd} 
              isDragged={draggedTaskId === task.id}
              onUpdateTask={onUpdateTask}
            />
        </div>
      </div>
    </div>
  );
}
