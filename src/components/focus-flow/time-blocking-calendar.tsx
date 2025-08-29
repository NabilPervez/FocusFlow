"use client"

import React from 'react';
import type { Task } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { SchedulableTask } from './schedulable-task';
import { CalendarSlot } from './calendar-slot';
import { Lightbulb, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface TimeBlockingCalendarProps {
  tasks: Task[];
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDropOnCalendar: (e: React.DragEvent<HTMLDivElement>, time: string, startMinutes: number) => void;
  suggestSchedule: () => void;
  resetSchedule: () => void;
  draggedTaskId: string | null;
  onUpdateTask: (task: Task) => void;
}

const timeSlots = Array.from({ length: 10 * 2 }, (_, i) => {
  const hour = 8 + Math.floor(i / 2);
  const minute = i % 2 === 0 ? '00' : '30';
  return `${hour.toString().padStart(2, '0')}:${minute}`;
});

const formatTime12hr = (time: string): string => {
    if (time.endsWith(':30')) return ''; // Don't label the half-hour marks
    const [hourStr] = time.split(':');
    const hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    let displayHour = hour % 12;
    if (displayHour === 0) displayHour = 12;
    return `${displayHour} ${ampm}`;
};

export function TimeBlockingCalendar({ 
  tasks, 
  onDragStart, 
  onDragOver, 
  onDragEnd, 
  onDropOnCalendar, 
  suggestSchedule,
  resetSchedule,
  draggedTaskId, 
  onUpdateTask 
}: TimeBlockingCalendarProps) {
  
  const schedulableTasks = tasks.filter(t => t.priority && !t.time);
  const scheduledTasks = tasks.filter(t => t.time);

  // Map tasks to their start minute for easier lookup
  const tasksByStartMinute = new Map<number, Task>();
  scheduledTasks.forEach(task => {
    if (task.time) {
        const [h, m] = task.time.split(':').map(Number);
        const startMinutes = (h * 60) + m;
        tasksByStartMinute.set(startMinutes, task);
    }
  });


  return (
    <Card className="p-4 md:p-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
        <h3 className="text-xl font-bold font-headline text-center sm:text-left">Today's Schedule</h3>
        <div className="flex items-center gap-2 justify-center sm:justify-end">
          <Button onClick={suggestSchedule} variant="outline" className="shadow-sm">
            <Lightbulb className="mr-2 h-4 w-4" />
            Suggest Schedule
          </Button>
          <Button onClick={resetSchedule} variant="outline" className="shadow-sm">
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset Schedule
          </Button>
        </div>
      </div>

      <div className="mb-6">
        <h4 className="font-headline font-semibold mb-3">Tasks to Schedule</h4>
        <ScrollArea className="h-48 w-full pr-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {schedulableTasks.length > 0 ? (
              schedulableTasks.map(task => (
                <SchedulableTask 
                  key={task.id}
                  task={task}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  isDragged={draggedTaskId === task.id}
                  onUpdateTask={onUpdateTask}
                />
              ))
            ) : (
              <p className="text-sm text-muted-foreground col-span-full text-center py-8">
                Prioritize tasks in section 2 to schedule them here.
              </p>
            )}
          </div>
        </ScrollArea>
      </div>
      
      <div className="grid grid-cols-[60px,1fr] gap-x-4">
        <div className='relative'>
             {/* Render time labels */}
            {timeSlots.map((time) => {
                const label = formatTime12hr(time);
                if (!label) return null;
                const [h] = time.split(':').map(Number);
                const topPosition = (h - 8) * 60; // 60px per hour
                return (
                    <div key={`label-${time}`} className="text-right text-xs sm:text-sm text-muted-foreground absolute w-full" style={{ top: `${topPosition - 8}px`}}>
                        {label}
                    </div>
                )
            })}
        </div>
        <div className="relative">
            {/* Render drop zones and grid lines */}
            {timeSlots.map((time, index) => {
                const [h, m] = time.split(':').map(Number);
                const startMinutes = (h * 60) + m;
                const isHour = m === 0;

                return (
                    <div 
                        key={time}
                        onDragOver={onDragOver} 
                        onDrop={(e) => onDropOnCalendar(e, time, startMinutes)}
                        className={cn(
                            "absolute w-full border-t",
                            isHour ? 'border-border' : 'border-border/50 border-dashed',
                            draggedTaskId && "bg-primary/5 transition-colors",
                        )}
                        style={{ top: `${(startMinutes - 8 * 60) / 2}px`, height: '30px' }}
                    />
                );
            })}
            
            {/* Render scheduled tasks */}
            {scheduledTasks.map(task => {
                if (!task.time) return null;
                const [h, m] = task.time.split(':').map(Number);
                const startMinutes = (h * 60) + m;
                const calendarStartMinutes = 8 * 60;
                const top = startMinutes - calendarStartMinutes;

                return (
                    <CalendarSlot 
                        key={task.id}
                        task={task} 
                        onDragStart={onDragStart} 
                        onDragEnd={onDragEnd} 
                        draggedTaskId={draggedTaskId}
                        style={{ top: `${top}px` }}
                    />
                )
            })}
            <div className='h-[600px] w-full'></div>
        </div>
      </div>
    </Card>
  );
}