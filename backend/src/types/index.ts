import { Request } from 'express';

// Extended Request interface for authenticated routes
export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    name: string;
  };
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Pagination types
export interface PaginationQuery {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

// Task types
export interface TaskFilters {
  status?: string;
  priority?: string;
  categoryId?: string;
  completed?: boolean;
  overdue?: boolean;
  dueDate?: string;
}

// Dashboard statistics
export interface DashboardStats {
  tasks: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
    completionRate: number;
  };
  notes: {
    total: number;
    favorites: number;
  };
  goals: {
    total: number;
    completed: number;
    inProgress: number;
    completionRate: number;
  };
  recentActivity: {
    tasksCompletedToday: number;
    notesCreatedToday: number;
    goalsUpdatedToday: number;
  };
}