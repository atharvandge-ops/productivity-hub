import express from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest, DashboardStats } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// All routes are protected
router.use(authenticateToken);

// @route   GET /api/dashboard/stats
// @desc    Get comprehensive dashboard statistics
// @access  Private
router.get('/stats', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Get all user data in parallel for performance
  const [
    tasksData,
    notesData,
    goalsData,
    recentTasksCompleted,
    recentNotesCreated,
    recentGoalsUpdated
  ] = await Promise.all([
    // Tasks statistics
    prisma.task.findMany({
      where: { userId },
      select: {
        completed: true,
        dueDate: true,
        completedAt: true,
        createdAt: true,
        priority: true,
        status: true
      }
    }),
    
    // Notes statistics
    prisma.note.findMany({
      where: { userId },
      select: {
        favorite: true,
        createdAt: true
      }
    }),
    
    // Goals statistics
    prisma.goal.findMany({
      where: { userId },
      select: {
        completed: true,
        current: true,
        target: true,
        updatedAt: true,
        createdAt: true
      }
    }),
    
    // Tasks completed today
    prisma.task.count({
      where: {
        userId,
        completedAt: { gte: startOfToday }
      }
    }),
    
    // Notes created today
    prisma.note.count({
      where: {
        userId,
        createdAt: { gte: startOfToday }
      }
    }),
    
    // Goals updated today
    prisma.goal.count({
      where: {
        userId,
        updatedAt: { gte: startOfToday }
      }
    })
  ]);

  // Calculate task statistics
  const totalTasks = tasksData.length;
  const completedTasks = tasksData.filter(task => task.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const overdueTasks = tasksData.filter(task => 
    !task.completed && task.dueDate && task.dueDate < now
  ).length;
  const taskCompletionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Calculate note statistics
  const totalNotes = notesData.length;
  const favoriteNotes = notesData.filter(note => note.favorite).length;

  // Calculate goal statistics
  const totalGoals = goalsData.length;
  const completedGoals = goalsData.filter(goal => goal.completed).length;
  const inProgressGoals = goalsData.filter(goal => 
    !goal.completed && goal.target && goal.current > 0
  ).length;
  const goalCompletionRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

  const stats: DashboardStats = {
    tasks: {
      total: totalTasks,
      completed: completedTasks,
      pending: pendingTasks,
      overdue: overdueTasks,
      completionRate: taskCompletionRate
    },
    notes: {
      total: totalNotes,
      favorites: favoriteNotes
    },
    goals: {
      total: totalGoals,
      completed: completedGoals,
      inProgress: inProgressGoals,
      completionRate: goalCompletionRate
    },
    recentActivity: {
      tasksCompletedToday: recentTasksCompleted,
      notesCreatedToday: recentNotesCreated,
      goalsUpdatedToday: recentGoalsUpdated
    }
  };

  res.json({
    success: true,
    message: 'Dashboard statistics retrieved successfully',
    data: stats
  });
}));

// @route   GET /api/dashboard/activity
// @desc    Get recent activity feed
// @access  Private
router.get('/activity', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const limit = parseInt(req.query.limit as string) || 20;
  const daysBack = parseInt(req.query.days as string) || 7;
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysBack);

  // Get recent activities
  const [recentTasks, recentNotes, recentGoals] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        OR: [
          { createdAt: { gte: startDate } },
          { completedAt: { gte: startDate } },
          { updatedAt: { gte: startDate } }
        ]
      },
      select: {
        id: true,
        title: true,
        completed: true,
        createdAt: true,
        updatedAt: true,
        completedAt: true
      },
      orderBy: { updatedAt: 'desc' },
      take: limit
    }),
    
    prisma.note.findMany({
      where: {
        userId,
        createdAt: { gte: startDate }
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true
      },
      orderBy: { updatedAt: 'desc' },
      take: limit
    }),
    
    prisma.goal.findMany({
      where: {
        userId,
        OR: [
          { createdAt: { gte: startDate } },
          { completedAt: { gte: startDate } },
          { updatedAt: { gte: startDate } }
        ]
      },
      select: {
        id: true,
        title: true,
        completed: true,
        current: true,
        target: true,
        createdAt: true,
        updatedAt: true,
        completedAt: true
      },
      orderBy: { updatedAt: 'desc' },
      take: limit
    })
  ]);

  // Combine and format activities
  const activities = [
    ...recentTasks.map(task => ({
      id: task.id,
      type: 'task' as const,
      action: task.completedAt && task.completedAt >= startDate ? 'completed' : 'created',
      title: task.title,
      timestamp: task.completedAt && task.completedAt >= startDate ? task.completedAt : task.createdAt
    })),
    ...recentNotes.map(note => ({
      id: note.id,
      type: 'note' as const,
      action: 'created',
      title: note.title,
      timestamp: note.createdAt
    })),
    ...recentGoals.map(goal => ({
      id: goal.id,
      type: 'goal' as const,
      action: goal.completedAt && goal.completedAt >= startDate ? 'completed' : 'updated',
      title: goal.title,
      timestamp: goal.completedAt && goal.completedAt >= startDate ? goal.completedAt : goal.updatedAt,
      progress: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : undefined
    }))
  ]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, limit);

  res.json({
    success: true,
    message: 'Recent activity retrieved successfully',
    data: activities
  });
}));

// @route   GET /api/dashboard/productivity-trends
// @desc    Get productivity trends over time
// @access  Private
router.get('/productivity-trends', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const days = parseInt(req.query.days as string) || 30;
  
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Get daily completion data
  const dailyData = [];
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);

    const [tasksCompleted, notesCreated, goalsUpdated] = await Promise.all([
      prisma.task.count({
        where: {
          userId,
          completedAt: {
            gte: dayStart,
            lt: dayEnd
          }
        }
      }),
      
      prisma.note.count({
        where: {
          userId,
          createdAt: {
            gte: dayStart,
            lt: dayEnd
          }
        }
      }),
      
      prisma.goal.count({
        where: {
          userId,
          updatedAt: {
            gte: dayStart,
            lt: dayEnd
          }
        }
      })
    ]);

    dailyData.push({
      date: dayStart.toISOString().split('T')[0],
      tasksCompleted,
      notesCreated,
      goalsUpdated,
      totalActivity: tasksCompleted + notesCreated + goalsUpdated
    });
  }

  res.json({
    success: true,
    message: 'Productivity trends retrieved successfully',
    data: {
      period: `${days} days`,
      trends: dailyData
    }
  });
}));

// @route   GET /api/dashboard/upcoming
// @desc    Get upcoming deadlines and due items
// @access  Private
router.get('/upcoming', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const limit = parseInt(req.query.limit as string) || 10;
  
  const now = new Date();
  const nextWeek = new Date();
  nextWeek.setDate(now.getDate() + 7);

  // Get upcoming tasks and goals
  const [upcomingTasks, upcomingGoals] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId,
        completed: false,
        dueDate: { not: null }
      },
      select: {
        id: true,
        title: true,
        dueDate: true,
        priority: true,
        category: {
          select: { name: true, color: true }
        }
      },
      orderBy: { dueDate: 'asc' },
      take: limit
    }),
    
    prisma.goal.findMany({
      where: {
        userId,
        completed: false,
        deadline: { not: null }
      },
      select: {
        id: true,
        title: true,
        deadline: true,
        current: true,
        target: true
      },
      orderBy: { deadline: 'asc' },
      take: limit
    })
  ]);

  // Categorize by urgency
  const overdue = [];
  const today = [];
  const thisWeek = [];
  const later = [];

  [...upcomingTasks, ...upcomingGoals].forEach(item => {
    const dueDate = new Date('dueDate' in item ? item.dueDate! : item.deadline!);
    const isOverdue = dueDate < now;
    const isToday = dueDate.toDateString() === now.toDateString();
    const isThisWeek = dueDate <= nextWeek;

    const formattedItem = {
      ...item,
      type: 'dueDate' in item ? 'task' : 'goal',
      dueDate: 'dueDate' in item ? item.dueDate : item.deadline,
      progress: 'target' in item && item.target ? 
        Math.min((item.current / item.target) * 100, 100) : undefined
    };

    if (isOverdue) overdue.push(formattedItem);
    else if (isToday) today.push(formattedItem);
    else if (isThisWeek) thisWeek.push(formattedItem);
    else later.push(formattedItem);
  });

  res.json({
    success: true,
    message: 'Upcoming items retrieved successfully',
    data: {
      overdue,
      today,
      thisWeek,
      later: later.slice(0, 5) // Limit later items
    }
  });
}));

export default router;