"use client"

import type { Task, Priority } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskCard } from './task-card';
import { cn } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

interface AbcdePrioritizationProps {
  tasks: Task[];
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDropOnPriority: (e: React.DragEvent<HTMLDivElement>, priority: Priority) => void;
  onDropOnUnprioritized: (e: React.DragEvent<HTMLDivElement>) => void;
  draggedTaskId: string | null;
}

const priorities: Priority[] = ['A', 'B', 'C', 'D', 'E'];
const priorityDescriptions: Record<Priority, string> = {
  A: "Must do",
  B: "Should do",
  C: "Nice to do",
  D: "Delegate",
  E: "Eliminate"
}

const priorityColors: Record<Priority, string> = {
  A: "border-destructive",
  B: "border-primary",
  C: "border-accent",
  D: "border-secondary-foreground",
  E: "border-muted-foreground",
}


export function AbcdePrioritization({ tasks, onDragStart, onDragOver, onDragEnd, onDropOnPriority, onDropOnUnprioritized, draggedTaskId }: AbcdePrioritizationProps) {
  const unprioritizedTasks = tasks.filter(t => !t.priority && t.matrixCategory !== 'delete');
  
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <Card 
        className="xl:col-span-1"
        onDragOver={onDragOver}
        onDrop={onDropOnUnprioritized}
      >
        <CardHeader>
          <CardTitle className="font-headline">Unprioritized Tasks</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 min-h-[100px] bg-muted/20 rounded-b-lg p-2 md:p-4">
          <ScrollArea className="h-[300px] pr-4">
            {unprioritizedTasks.length === 0 && <p className="text-sm text-muted-foreground text-center pt-10">Add tasks to the matrix above to see them here.</p>}
            <div className="space-y-2">
            {unprioritizedTasks.map(task => (
              <TaskCard key={task.id} task={task} onDragStart={onDragStart} onDragEnd={onDragEnd} isDragged={draggedTaskId === task.id} />
            ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 xl:col-span-2">
        {priorities.map(p => {
          const priorityTasks = tasks.filter(t => t.priority === p);
          return (
            <div 
              key={p} 
              onDragOver={onDragOver} 
              onDrop={(e) => onDropOnPriority(e, p)} 
              className={cn("bg-card rounded-lg border-2 flex flex-col transition-all", priorityColors[p], draggedTaskId && !tasks.find(t => t.id === draggedTaskId)?.priority && "bg-primary/5")}
            >
              <div className={cn("p-2 text-center border-b-2", priorityColors[p])}>
                <h3 className="font-bold font-headline text-lg">{p}</h3>
                <p className="text-xs text-muted-foreground">{priorityDescriptions[p]}</p>
              </div>
              <ScrollArea className="flex-grow">
                <div className="p-2 space-y-2 min-h-[200px]">
                  {priorityTasks.map(task => (
                    <TaskCard key={task.id} task={task} onDragStart={onDragStart} onDragEnd={onDragEnd} isDragged={draggedTaskId === task.id} />
                  ))}
                </div>
              </ScrollArea>
            </div>
          );
        })}
      </div>
    </div>
  );
}
