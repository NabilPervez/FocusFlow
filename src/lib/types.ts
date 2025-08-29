export type MatrixCategory = "do" | "schedule" | "delegate" | "delete";
export type Priority = "A" | "B" | "C" | "D" | "E";

export interface Task {
  id: string;
  content: string;
  matrixCategory: MatrixCategory;
  priority?: Priority;
  time?: string; // e.g., "08:00"
  duration?: number; // in minutes
}
