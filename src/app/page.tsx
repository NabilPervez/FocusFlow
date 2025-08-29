"use client";

import { useState, useCallback } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import type { Task, MatrixCategory, Priority } from '@/lib/types';
import { Header } from '@/components/layout/header';
import { EisenhowerMatrix } from '@/components/focus-flow/eisenhower-matrix';
import { AbcdePrioritization } from '@/components/focus-flow/abcde-prioritization';
import { TimeBlockingCalendar } from '@/components/focus-flow/time-blocking-calendar';
import { toast } from '@/hooks/use-toast';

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
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      // Create a copy of tasks to modify
      let newTasks = [...tasks];
      // Find and unschedule any task currently in the target slot
      const existingTaskIndex = newTasks.findIndex(t => t.time === time);
      if (existingTaskIndex !== -1) {
        const { time: _, ...rest } = newTasks[existingTaskIndex];
        newTasks[existingTaskIndex] = rest;
      }
      // Find and update the dragged task
      const draggedTaskIndex = newTasks.findIndex(t => t.id === taskId);
      if (draggedTaskIndex !== -1) {
        newTasks[draggedTaskIndex] = { ...newTasks[draggedTaskIndex], time };
      }
      setTasks(newTasks);
    }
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
    const sortedTasks = [...tasks]
      .filter(t => t.priority && (t.priority === 'A' || t.priority === 'B' || t.priority === 'C') && !t.time)
      .sort((a, b) => (a.priority || 'Z').localeCompare(b.priority || 'Z'));
    
    const timeSlots = Array.from({ length: 10 }, (_, i) => `${(i + 8).toString().padStart(2, '0')}:00`);
    const existingTimes = new Set(tasks.map(t => t.time).filter(Boolean));
    const availableSlots = timeSlots.filter(slot => !existingTimes.has(slot));

    let updatedTasks = [...tasks];
    let scheduledCount = 0;
    sortedTasks.forEach(task => {
      if (availableSlots.length > 0) {
        const slot = availableSlots.shift();
        if (slot) {
          const taskIndex = updatedTasks.findIndex(t => t.id === task.id);
          if (taskIndex !== -1) {
            updatedTasks[taskIndex] = { ...updatedTasks[taskIndex], time: slot };
            scheduledCount++;
          }
        }
      }
    });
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
