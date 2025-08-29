"use client"

import type { Task } from '@/lib/types';
import { TaskCard } from './task-card';

interface CalendarSlotProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragEnd: () => void;
  draggedTaskId: string | null;
}

export function CalendarSlot({ task, onDragStart, onDragEnd, draggedTaskId }: CalendarSlotProps) {
  const height = task.duration || 60; // 1px per minute
  
  return (
    <div 
      className="absolute top-0 left-0 w-full"
      style={{ height: `${height}px`}}
    >
      <div className="p-1 h-full">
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
