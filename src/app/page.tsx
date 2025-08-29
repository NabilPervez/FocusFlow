"use client";

import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Task, MatrixCategory, Priority } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { EisenhowerMatrix } from '@/components/focus-flow/eisenhower-matrix';
import { AbcdePrioritization } from '@/components/focus-flow/abcde-prioritization';
import { TimeBlockingCalendar } from '@/components/focus-flow/time-blocking-calendar';
import { toast } from '@/hooks/use-toast';

// Helper function to convert time string "HH:mm" to minutes from midnight
const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

// Helper function to check for overlaps
const doesOverlap = (taskA: Task, taskB: Task): boolean => {
  if (!taskA.time || !taskB.time) return false;
  const startA = timeToMinutes(taskA.time);
  const endA = startA + (taskA.duration || 60);
  const startB = timeToMinutes(taskB.time);
  const endB = startB + (taskB.duration || 60);
  return startA < endB && endA > startB;
};


export default function Home() {
  const [tasks, setTasks] = useLocalStorage<Task[]>('tasks', []);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const handleAddTask = useCallback((content: string, matrixCategory: MatrixCategory) => {
    if (!content.trim()) return;
    const newTask: Task = {
      id: `task-${Date.now()}-${Math.random()}`,
      content,
      matrixCategory,
      duration: 60, // Default to 60 minutes
    };
    setTasks(prev => [...prev, newTask]);
    if (matrixCategory === 'delete') {
       toast({
        title: "Task Categorized",
        description: `Task added to "Delete" will not appear in the prioritization list.`,
      })
    }
  }, [setTasks]);

  const updateTask = useCallback((updatedTask: Task) => {
    setTasks(prev => prev.map(task => task.id === updatedTask.id ? updatedTask : task));
  }, [setTasks]);

  const deleteTask = useCallback((taskId: string) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  }, [setTasks]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
    setDraggedTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggedTaskId(null);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDropOnPriority = (e: React.DragEvent<HTMLDivElement>, priority: Priority) => {
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTask({ ...task, priority, time: undefined });
    }
  };
  
  const handleDropOnCalendar = (e: React.DragEvent<HTMLDivElement>, time: string) => {
    const taskId = e.dataTransfer.getData('taskId');
    const draggedTask = tasks.find(t => t.id === taskId);
    if (!draggedTask) return;

    const potentialNewTask = { ...draggedTask, time };

    // Check for overlap with any other task
    const isOverlapping = tasks.some(existingTask => {
      // Don't check against the task being dragged
      if (existingTask.id === taskId || !existingTask.time) return false;
      return doesOverlap(potentialNewTask, existingTask);
    });

    if (isOverlapping) {
      toast({
        variant: "destructive",
        title: "Cannot Schedule Task",
        description: "This time slot overlaps with another scheduled task.",
      });
      return;
    }

    // Proceed with update if no overlap
    let newTasks = tasks.map(t =>
      t.id === taskId ? potentialNewTask : t
    );
    setTasks(newTasks);
  };

  const handleDropOnUnprioritized = (e: React.DragEvent<HTMLDivElement>) => {
    const taskId = e.dataTransfer.getData('taskId');
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        updateTask({
            id: task.id,
            content: task.content,
            matrixCategory: task.matrixCategory,
            duration: task.duration,
        });
    }
  };

  const suggestSchedule = () => {
    let updatedTasks = [...tasks];

    // Separate scheduled tasks from unscheduled ones
    const scheduledTasks = updatedTasks.filter(t => t.time);
    const unscheduledTasks = updatedTasks.filter(t => !t.time && t.priority && ['A', 'B', 'C'].includes(t.priority));

    // Sort tasks to be scheduled by priority
    unscheduledTasks.sort((a, b) => (a.priority || 'Z').localeCompare(b.priority || 'Z'));
    
    // Create a timeline of busy slots from already scheduled tasks
    const busySlots: { start: number; end: number }[] = scheduledTasks.map(t => {
        const start = timeToMinutes(t.time!);
        const end = start + (t.duration || 60);
        return { start, end };
    }).sort((a,b) => a.start - b.start);

    const calendarStart = 8 * 60; // 8 AM in minutes
    const calendarEnd = 18 * 60;   // 6 PM in minutes
    let scheduledCount = 0;

    for (const task of unscheduledTasks) {
        let findSlot = false;
        let potentialStartTime = calendarStart;
        
        while (!findSlot && potentialStartTime < calendarEnd) {
            const potentialEndTime = potentialStartTime + (task.duration || 60);
            if (potentialEndTime > calendarEnd) break; // Task doesn't fit in the calendar

            let isOverlapping = false;
            for (const busy of busySlots) {
                if (potentialStartTime < busy.end && potentialEndTime > busy.start) {
                    isOverlapping = true;
                    // Jump to the end of the current busy slot to find the next available time
                    potentialStartTime = busy.end; 
                    break;
                }
            }

            if (!isOverlapping) {
                // Found a free slot
                const hours = Math.floor(potentialStartTime / 60);
                const minutes = potentialStartTime % 60;
                const newTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
                
                // Find the original task and update its time
                const taskIndex = updatedTasks.findIndex(t => t.id === task.id);
                if (taskIndex !== -1) {
                    updatedTasks[taskIndex].time = newTime;
                }
                
                // Add this newly scheduled task to busy slots and re-sort
                busySlots.push({ start: potentialStartTime, end: potentialEndTime });
                busySlots.sort((a, b) => a.start - b.start);
                
                scheduledCount++;
                findSlot = true; // Exit the while loop for this task
            }
        }
    }

    setTasks(updatedTasks);
    toast({
      title: "Schedule Suggested",
      description: `We've placed ${scheduledCount} of your top-priority tasks on the calendar.`,
    })
  };

  const resetSchedule = () => {
    setTasks(prevTasks =>
      prevTasks.map(task => {
        if (task.time) {
          const { time, ...rest } = task;
          return rest;
        }
        return task;
      })
    );
    toast({
      title: "Schedule Reset",
      description: "All scheduled tasks have been returned to the list.",
    });
  };


  return (
    <div className="min-h-screen bg-background text-foreground font-body">
      <Header />
      <main className="container mx-auto p-4 space-y-12">
        <section id="eisenhower-matrix">
          <h2 className="text-3xl font-headline font-bold mb-4 text-center">1. Capture & Categorize</h2>
          <p className="text-center text-muted-foreground mb-6 max-w-2xl mx-auto">Add your tasks to the Eisenhower Matrix. What's important? What's urgent? This helps you get a clear overview of everything on your plate.</p>
          <EisenhowerMatrix tasks={tasks} onAddTask={handleAddTask} onDeleteTask={deleteTask} />
        </section>

        <section id="abcde-prioritization">
          <h2 className="text-3xl font-headline font-bold mb-4 text-center">2. Prioritize with ABCDE</h2>
          <p className="text-center text-muted-foreground mb-6 max-w-2xl mx-auto">Now, drag tasks from the "Unprioritized" list into the A, B, C, D, or E columns to assign a clear priority level to each item.</p>
          <AbcdePrioritization 
            tasks={tasks} 
            onDragStart={handleDragStart} 
            onDragOver={handleDragOver} 
            onDragEnd={handleDragEnd}
            onDropOnPriority={handleDropOnPriority} 
            onDropOnUnprioritized={handleDropOnUnprioritized}
            draggedTaskId={draggedTaskId}
          />
        </section>

        <section id="time-blocking">
          <h2 className="text-3xl font-headline font-bold mb-4 text-center">3. Block Your Time</h2>
          <p className="text-center text-muted-foreground mb-6 max-w-2xl mx-auto">Drag your prioritized tasks onto your calendar to create a concrete, focused schedule for your day.</p>
          <TimeBlockingCalendar 
            tasks={tasks}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
            onDropOnCalendar={handleDropOnCalendar}
            suggestSchedule={suggestSchedule}
            resetSchedule={resetSchedule}
            draggedTaskId={draggedTaskId}
            onUpdateTask={updateTask}
          />
        </section>
      </main>
    </div>
  );
}
