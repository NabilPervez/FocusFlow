"use client";

import { useState } from 'react';
import type { MatrixCategory } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EisenhowerMatrixProps {
  onAddTask: (content: string, matrixCategory: MatrixCategory) => void;
}

const quadrantData: Record<MatrixCategory, { title: string; description: string; className: string }> = {
  do: { title: "Urgent & Important", description: "Do it now", className: "border-destructive" },
  schedule: { title: "Not Urgent & Important", description: "Schedule a time to do it", className: "border-primary" },
  delegate: { title: "Urgent & Not Important", description: "Who can do it for you?", className: "border-accent" },
  delete: { title: "Not Urgent & Not Important", description: "Eliminate it", className: "border-muted-foreground" },
};

export function EisenhowerMatrix({ onAddTask }: EisenhowerMatrixProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {(Object.keys(quadrantData) as MatrixCategory[]).map(category => (
        <Quadrant key={category} category={category} onAddTask={onAddTask} />
      ))}
    </div>
  );
}

interface QuadrantProps {
  category: MatrixCategory;
  onAddTask: (content: string, matrixCategory: MatrixCategory) => void;
}

function Quadrant({ category, onAddTask }: QuadrantProps) {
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
    <Card className={cn("shadow-lg transition-shadow hover:shadow-xl border-2", className)}>
      <CardHeader>
        <CardTitle className="font-headline">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex gap-2">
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
      </CardContent>
    </Card>
  );
}