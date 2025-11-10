export enum TaskStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
}

export enum TaskType {
  EMAIL = 'EMAIL',
  CALENDAR = 'CALENDAR',
  APPROVAL = 'APPROVAL',
  GENERIC = 'GENERIC',
  REPORT = 'REPORT',
  NOTIFICATION = 'NOTIFICATION',
}

export interface EmailContent {
  subject: string;
  body: string;
}

export interface CalendarEvent {
  eventTitle: string;
  eventDescription: string;
  durationInMinutes: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  avatarColor: string;
}

export interface Comment {
    id: string;
    author: string;
    text: string;
    timestamp: string;
}

export interface Notification {
    id: string;
    message: string;
    timestamp: string;
    isRead: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  emailContent?: EmailContent;
  calendarEvent?: CalendarEvent;
  assigneeId?: string | null;
  executionError?: string;
  comments?: Comment[];
}

export interface Workflow {
  id: string;
  name: string;
  tasks: Task[];
}

export interface User {
  email: string;
}

export interface WorkflowExecutionLog {
    id: string;
    workflowName: string;
    status: 'COMPLETED' | 'FAILED';
    timestamp: string;
    durationSeconds: number;
    tasks: Task[];
}

export interface AIInsight {
    isLoading: boolean;
    suggestion: string | null;
    error: string | null;
}
