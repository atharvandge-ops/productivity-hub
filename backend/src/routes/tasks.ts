import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { PrismaClient, Priority, Status } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest, PaginationQuery, TaskFilters } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// All routes are protected
router.use(authenticateToken);

// Validation rules
const taskValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('priority')
    .optional()
    .isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    .withMessage('Priority must be LOW, MEDIUM, HIGH, or URGENT'),
  body('status')
    .optional()
    .isIn(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'])
    .withMessage('Status must be TODO, IN_PROGRESS, REVIEW, or DONE'),
  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Due date must be a valid date'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('categoryId')
    .optional()
    .isString()
    .withMessage('Category ID must be a string')
];

// @route   GET /api/tasks
// @desc    Get all tasks for authenticated user with filters and pagination
// @access  Private
router.get('/', 
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().trim(),
    query('status').optional().isIn(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE']),
    query('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    query('completed').optional().isBoolean().toBoolean(),
    query('overdue').optional().isBoolean().toBoolean(),
    query('categoryId').optional().isString(),
    query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'dueDate', 'priority', 'title']),
    query('sortOrder').optional().isIn(['asc', 'desc'])
  ],
  asyncHandler(async (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user?.id;
    const { 
      page = 1, 
      limit = 20, 
      search, 
      status, 
      priority, 
      completed, 
      overdue, 
      categoryId,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query as PaginationQuery & TaskFilters;

    // Build where clause
    const where: any = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (typeof completed === 'boolean') where.completed = completed;
    if (categoryId) where.categoryId = categoryId;

    if (overdue) {
      where.dueDate = { lt: new Date() };
      where.completed = false;
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get total count for pagination
    const totalItems = await prisma.task.count({ where });

    // Get tasks with pagination
    const tasks = await prisma.task.findMany({
      where,
      include: {
        category: {
          select: { id: true, name: true, color: true }
        }
      },
      orderBy: { [sortBy]: sortOrder },
      skip: offset,
      take: limit
    });

    // Calculate pagination info
    const totalPages = Math.ceil(totalItems / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: {
        tasks,
        pagination: {
          currentPage: page,
          totalPages,
          totalItems,
          itemsPerPage: limit,
          hasNextPage,
          hasPrevPage
        }
      }
    });
  })
);

// @route   GET /api/tasks/:id
// @desc    Get single task by ID
// @access  Private
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: { id, userId },
    include: {
      category: {
        select: { id: true, name: true, color: true }
      }
    }
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  res.json({
    success: true,
    message: 'Task retrieved successfully',
    data: task
  });
}));

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', taskValidation, asyncHandler(async (req: AuthRequest, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const userId = req.user?.id;
  const { title, description, priority, status, dueDate, tags, categoryId } = req.body;

  // Verify category belongs to user if provided
  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId }
    });
    
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category not found or does not belong to user'
      });
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      priority: priority as Priority,
      status: status as Status,
      dueDate: dueDate ? new Date(dueDate) : null,
      tags: tags || [],
      userId,
      categoryId
    },
    include: {
      category: {
        select: { id: true, name: true, color: true }
      }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task
  });
}));

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', taskValidation, asyncHandler(async (req: AuthRequest, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const userId = req.user?.id;
  const { id } = req.params;
  const { title, description, priority, status, dueDate, tags, categoryId, completed } = req.body;

  // Check if task exists and belongs to user
  const existingTask = await prisma.task.findFirst({
    where: { id, userId }
  });

  if (!existingTask) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  // Verify category belongs to user if provided
  if (categoryId) {
    const category = await prisma.category.findFirst({
      where: { id: categoryId, userId }
    });
    
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Category not found or does not belong to user'
      });
    }
  }

  // Handle completion logic
  const updateData: any = {
    title,
    description,
    priority: priority as Priority,
    status: status as Status,
    dueDate: dueDate ? new Date(dueDate) : null,
    tags: tags || [],
    categoryId
  };

  if (typeof completed === 'boolean') {
    updateData.completed = completed;
    if (completed && !existingTask.completed) {
      updateData.completedAt = new Date();
    } else if (!completed && existingTask.completed) {
      updateData.completedAt = null;
    }
  }

  const task = await prisma.task.update({
    where: { id },
    data: updateData,
    include: {
      category: {
        select: { id: true, name: true, color: true }
      }
    }
  });

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: task
  });
}));

// @route   PATCH /api/tasks/:id/toggle
// @desc    Toggle task completion status
// @access  Private
router.patch('/:id/toggle', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const existingTask = await prisma.task.findFirst({
    where: { id, userId }
  });

  if (!existingTask) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      completed: !existingTask.completed,
      completedAt: !existingTask.completed ? new Date() : null,
      status: !existingTask.completed ? Status.DONE : Status.TODO
    },
    include: {
      category: {
        select: { id: true, name: true, color: true }
      }
    }
  });

  res.json({
    success: true,
    message: `Task ${task.completed ? 'completed' : 'reopened'} successfully`,
    data: task
  });
}));

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const task = await prisma.task.findFirst({
    where: { id, userId }
  });

  if (!task) {
    return res.status(404).json({
      success: false,
      message: 'Task not found'
    });
  }

  await prisma.task.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Task deleted successfully'
  });
}));

// @route   DELETE /api/tasks
// @desc    Delete multiple tasks
// @access  Private
router.delete('/', 
  [body('taskIds').isArray().withMessage('Task IDs must be an array')],
  asyncHandler(async (req: AuthRequest, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const userId = req.user?.id;
    const { taskIds } = req.body;

    const result = await prisma.task.deleteMany({
      where: {
        id: { in: taskIds },
        userId
      }
    });

    res.json({
      success: true,
      message: `${result.count} task(s) deleted successfully`,
      data: { deletedCount: result.count }
    });
  })
);

export default router;