"use client";

import { useState } from 'react';
import type { Task, MatrixCategory } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface EisenhowerMatrixProps {
  tasks: Task[];
  onAddTask: (content: string, matrixCategory: MatrixCategory) => void;
  onDeleteTask: (taskId: string) => void;
}

const quadrantData: Record<MatrixCategory, { title: string; description: string; className: string }> = {
  do: { title: "Urgent & Important", description: "Do it now", className: "border-destructive" },
  schedule: { title: "Not Urgent & Important", description: "Schedule a time to do it", className: "border-primary" },
  delegate: { title: "Urgent & Not Important", description: "Who can do it for you?", className: "border-accent" },
  delete: { title: "Not Urgent & Not Important", description: "Eliminate it", className: "border-muted-foreground" },
};

export function EisenhowerMatrix({ tasks, onAddTask, onDeleteTask }: EisenhowerMatrixProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {(Object.keys(quadrantData) as MatrixCategory[]).map(category => (
        <Quadrant 
          key={category} 
          category={category} 
          tasks={tasks.filter(t => t.matrixCategory === category)}
          onAddTask={onAddTask} 
          onDeleteTask={onDeleteTask}
        />
      ))}
    </div>
  );
}

interface QuadrantProps {
  category: MatrixCategory;
  tasks: Task[];
  onAddTask: (content: string, matrixCategory: MatrixCategory) => void;
  onDeleteTask: (taskId: string) => void;
}

function Quadrant({ category, tasks, onAddTask, onDeleteTask }: QuadrantProps) {
  const [taskContent, setTaskContent] = useState('');
  const { title, description, className } = quadrantData[category];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(taskContent.trim()) {
        onAddTask(taskContent, category);
        setTaskContent('');
    }
  };

  return (
    <Card className={cn("shadow-lg transition-shadow hover:shadow-xl border-2 flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="font-headline">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col flex-grow">
        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <Input
            type="text"
            value={taskContent}
            onChange={(e) => setTaskContent(e.target.value)}
            placeholder="Add a new task..."
          />
          <Button type="submit" size="icon" aria-label={`Add task to ${title}`}>
            <Plus className="h-4 w-4" />
          </Button>
        </form>
        <ScrollArea className="flex-grow h-32 pr-4 -mr-4">
            <div className="space-y-2">
                {tasks.map(task => (
                    <div key={task.id} className="bg-card/50 p-2 rounded-md text-sm flex items-center justify-between gap-2">
                        <span className="truncate">{task.content}</span>
                        <Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => onDeleteTask(task.id)}>
                            <X className="h-4 w-4"/>
                        </Button>
                    </div>
                ))}
            </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
