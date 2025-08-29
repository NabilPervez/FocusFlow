"use client"

import React from 'react';
import type { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { TaskCard } from './task-card';
import { Lightbulb } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimeBlockingCalendarProps {
  tasks: Task[];
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDropOnCalendar: (e: React.DragEvent<HTMLDivElement>, time: string) => void;
  suggestSchedule: () => void;
  draggedTaskId: string | null;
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


export function TimeBlockingCalendar({ tasks, onDragStart, onDragOver, onDragEnd, onDropOnCalendar, suggestSchedule, draggedTaskId }: TimeBlockingCalendarProps) {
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
          return (
            <React.Fragment key={time}>
              <div className="text-right text-xs sm:text-sm text-muted-foreground relative -top-1.5">
                {formatTime12hr(time)}
              </div>
              <div 
                onDragOver={onDragOver} 
                onDrop={(e) => onDropOnCalendar(e, time)}
                className={cn(
                    "min-h-[60px] p-1 flex items-center justify-center border-t",
                    draggedTaskId && "bg-primary/5",
                    index === timeSlots.length -1 && "border-b"
                )}
              >
                {taskForSlot && (
                  <div className="w-full">
                    <TaskCard task={taskForSlot} onDragStart={onDragStart} onDragEnd={onDragEnd} isDragged={draggedTaskId === taskForSlot.id} />
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </Card>
  );
}
