"use client"

import React, { useState } from 'react';
import type { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TaskCard } from './task-card';
import { Lightbulb, Check, X, Pencil } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '../ui/input';

interface TimeBlockingCalendarProps {
  tasks: Task[];
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDropOnCalendar: (e: React.DragEvent<HTMLDivElement>, time: string) => void;
  suggestSchedule: () => void;
  draggedTaskId: string | null;
  onUpdateTask: (task: Task) => void;
}

const timeSlots = Array.from({ length: 10 }, (_, i) => {
  const hour = i + 8;
  return `${hour.toString().padStart(2, '0')}:00`;
});

const formatTime12hr = (time: string): string => {
    const [hourStr] = time.split(':');
    const hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    let displayHour = hour % 12;
    if (displayHour === 0) displayHour = 12;
    return `${displayHour} ${ampm}`;
};

const TaskSlot = ({ task, onDragStart, onDragEnd, draggedTaskId, onUpdateTask }: { task: Task, onDragStart: any, onDragEnd: any, draggedTaskId: string | null, onUpdateTask: (task: Task) => void }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [duration, setDuration] = useState(task.duration || 60);

  const handleUpdate = () => {
    onUpdateTask({ ...task, duration });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDuration(task.duration || 60);
    setIsEditing(false);
  };

  const height = (task.duration || 60); // 1 minute = 1px, 60px per hour slot
  
  return (
    <div className="w-full relative" style={{ height: `${height}px`, minHeight: '60px' }}>
      <TaskCard task={task} onDragStart={onDragStart} onDragEnd={onDragEnd} isDragged={draggedTaskId === task.id} />
      <div className="absolute top-1 right-1 z-10 flex items-center gap-1">
        {isEditing ? (
          <div className="flex items-center gap-1 p-1 rounded-md bg-background/80">
            <Input 
              type="number" 
              value={duration} 
              onChange={(e) => setDuration(parseInt(e.target.value))} 
              className="w-16 h-7 text-xs"
              min="15"
              step="15"
            />
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={handleUpdate}><Check className="h-4 w-4 text-green-500" /></Button>
            <Button size="icon" variant="ghost" className="h-6 w-6" onClick={handleCancel}><X className="h-4 w-4 text-red-500" /></Button>
          </div>
        ) : (
          <Button size="icon" variant="ghost" className="h-7 w-7 bg-background/50 hover:bg-background/80" onClick={() => setIsEditing(true)}>
            <Pencil className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
};


export function TimeBlockingCalendar({ tasks, onDragStart, onDragOver, onDragEnd, onDropOnCalendar, suggestSchedule, draggedTaskId, onUpdateTask }: TimeBlockingCalendarProps) {
  return (
    <Card className="p-4 md:p-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <h3 className="text-xl font-bold font-headline text-center sm:text-left">Today's Schedule</h3>
        <Button onClick={suggestSchedule} variant="outline" className="shadow-sm">
          <Lightbulb className="mr-2 h-4 w-4" />
          Suggest Schedule
        </Button>
      </div>
      <div className="grid grid-cols-[60px,1fr] gap-x-4">
        {timeSlots.map((time, index) => {
          const taskForSlot = tasks.find(t => t.time === time);
          const duration = taskForSlot?.duration || 60;
          const height = duration;

          return (
            <React.Fragment key={time}>
              <div className="text-right text-xs sm:text-sm text-muted-foreground relative -top-1.5">
                {formatTime12hr(time)}
              </div>
              <div 
                onDragOver={onDragOver} 
                onDrop={(e) => onDropOnCalendar(e, time)}
                className={cn(
                    "p-1 flex items-start justify-center border-t",
                    draggedTaskId && !taskForSlot && "bg-primary/5",
                    index === timeSlots.length -1 && "border-b"
                )}
                style={{ height: `${height}px`, minHeight: '60px' }}
              >
                {taskForSlot && (
                  <TaskSlot 
                    task={taskForSlot} 
                    onDragStart={onDragStart} 
                    onDragEnd={onDragEnd} 
                    draggedTaskId={draggedTaskId}
                    onUpdateTask={onUpdateTask}
                  />
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </Card>
  );
}
