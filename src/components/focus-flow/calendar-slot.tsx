"use client"

import type { Task } from '@/lib/types';
import { TaskCard } from './task-card';
import { cn } from '@/lib/utils';

interface CalendarSlotProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  draggedTaskId: string | null;
  style: React.CSSProperties;
}

export function CalendarSlot({ task, onDragStart, onDragEnd, draggedTaskId, style }: CalendarSlotProps) {
  const height = task.duration || 60; // 1px per minute
  
  return (
    <div 
      className="absolute w-full"
      style={{ ...style, height: `${height}px`}}
    >
      <div className={cn("p-1 h-full")}>
        <div className="h-full">
            <TaskCard 
              task={task} 
              onDragStart={onDragStart} 
              onDragEnd={onDragEnd} 
              isDragged={draggedTaskId === task.id}
              className="h-full"
            />
        </div>
      </div>
    </div>
  );
}
