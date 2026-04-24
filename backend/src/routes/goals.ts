import express from 'express';
import { body, query, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest, PaginationQuery } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// All routes are protected
router.use(authenticateToken);

// Validation rules
const goalValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('target')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Target must be a positive integer'),
  body('current')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Current must be a non-negative integer'),
  body('unit')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Unit must not exceed 50 characters'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date')
];

// @route   GET /api/goals
// @desc    Get all goals for authenticated user with filters and pagination
// @access  Private
router.get('/', 
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().trim(),
    query('completed').optional().isBoolean().toBoolean(),
    query('overdue').optional().isBoolean().toBoolean(),
    query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'deadline', 'title']),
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
      completed,
      overdue,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query as PaginationQuery & { completed?: boolean; overdue?: boolean };

    // Build where clause
    const where: any = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (typeof completed === 'boolean') {
      where.completed = completed;
    }

    if (overdue) {
      where.deadline = { lt: new Date() };
      where.completed = false;
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get total count for pagination
    const totalItems = await prisma.goal.count({ where });

    // Get goals with pagination
    const goals = await prisma.goal.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: offset,
      take: limit
    });

    // Add progress percentage to each goal
    const goalsWithProgress = goals.map(goal => ({
      ...goal,
      progressPercentage: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0
    }));

    // Calculate pagination info
    const totalPages = Math.ceil(totalItems / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      success: true,
      message: 'Goals retrieved successfully',
      data: {
        goals: goalsWithProgress,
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

// @route   GET /api/goals/:id
// @desc    Get single goal by ID
// @access  Private
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const goal = await prisma.goal.findFirst({
    where: { id, userId }
  });

  if (!goal) {
    return res.status(404).json({
      success: false,
      message: 'Goal not found'
    });
  }

  // Add progress percentage
  const goalWithProgress = {
    ...goal,
    progressPercentage: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0
  };

  res.json({
    success: true,
    message: 'Goal retrieved successfully',
    data: goalWithProgress
  });
}));

// @route   POST /api/goals
// @desc    Create a new goal
// @access  Private
router.post('/', goalValidation, asyncHandler(async (req: AuthRequest, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const userId = req.user?.id;
  const { title, description, target, current, unit, deadline } = req.body;

  const goal = await prisma.goal.create({
    data: {
      title,
      description,
      target,
      current: current || 0,
      unit,
      deadline: deadline ? new Date(deadline) : null,
      userId
    }
  });

  // Add progress percentage
  const goalWithProgress = {
    ...goal,
    progressPercentage: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0
  };

  res.status(201).json({
    success: true,
    message: 'Goal created successfully',
    data: goalWithProgress
  });
}));

// @route   PUT /api/goals/:id
// @desc    Update a goal
// @access  Private
router.put('/:id', goalValidation, asyncHandler(async (req: AuthRequest, res) => {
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
  const { title, description, target, current, unit, deadline, completed } = req.body;

  // Check if goal exists and belongs to user
  const existingGoal = await prisma.goal.findFirst({
    where: { id, userId }
  });

  if (!existingGoal) {
    return res.status(404).json({
      success: false,
      message: 'Goal not found'
    });
  }

  // Handle completion logic
  const updateData: any = {
    title,
    description,
    target,
    current: current !== undefined ? current : existingGoal.current,
    unit,
    deadline: deadline ? new Date(deadline) : null
  };

  if (typeof completed === 'boolean') {
    updateData.completed = completed;
    if (completed && !existingGoal.completed) {
      updateData.completedAt = new Date();
    } else if (!completed && existingGoal.completed) {
      updateData.completedAt = null;
    }
  }

  // Auto-complete if current reaches target
  if (target && updateData.current >= target && !existingGoal.completed) {
    updateData.completed = true;
    updateData.completedAt = new Date();
  }

  const goal = await prisma.goal.update({
    where: { id },
    data: updateData
  });

  // Add progress percentage
  const goalWithProgress = {
    ...goal,
    progressPercentage: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0
  };

  res.json({
    success: true,
    message: 'Goal updated successfully',
    data: goalWithProgress
  });
}));

// @route   PATCH /api/goals/:id/progress
// @desc    Update goal progress
// @access  Private
router.patch('/:id/progress', 
  [
    body('increment')
      .optional()
      .isInt()
      .withMessage('Increment must be an integer'),
    body('current')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Current must be a non-negative integer')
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
    const { id } = req.params;
    const { increment, current } = req.body;

    const existingGoal = await prisma.goal.findFirst({
      where: { id, userId }
    });

    if (!existingGoal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    let newCurrent: number;
    if (current !== undefined) {
      newCurrent = current;
    } else if (increment !== undefined) {
      newCurrent = Math.max(0, existingGoal.current + increment);
    } else {
      return res.status(400).json({
        success: false,
        message: 'Either increment or current value is required'
      });
    }

    // Check if goal should be marked as completed
    const shouldComplete = existingGoal.target && newCurrent >= existingGoal.target && !existingGoal.completed;

    const updateData: any = { current: newCurrent };
    if (shouldComplete) {
      updateData.completed = true;
      updateData.completedAt = new Date();
    }

    const goal = await prisma.goal.update({
      where: { id },
      data: updateData
    });

    // Add progress percentage
    const goalWithProgress = {
      ...goal,
      progressPercentage: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0
    };

    res.json({
      success: true,
      message: shouldComplete ? 'Goal completed! 🎉' : 'Progress updated successfully',
      data: goalWithProgress
    });
  })
);

// @route   PATCH /api/goals/:id/toggle
// @desc    Toggle goal completion status
// @access  Private
router.patch('/:id/toggle', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const existingGoal = await prisma.goal.findFirst({
    where: { id, userId }
  });

  if (!existingGoal) {
    return res.status(404).json({
      success: false,
      message: 'Goal not found'
    });
  }

  const goal = await prisma.goal.update({
    where: { id },
    data: {
      completed: !existingGoal.completed,
      completedAt: !existingGoal.completed ? new Date() : null
    }
  });

  // Add progress percentage
  const goalWithProgress = {
    ...goal,
    progressPercentage: goal.target ? Math.min((goal.current / goal.target) * 100, 100) : 0
  };

  res.json({
    success: true,
    message: `Goal ${goal.completed ? 'completed' : 'reopened'} successfully`,
    data: goalWithProgress
  });
}));

// @route   DELETE /api/goals/:id
// @desc    Delete a goal
// @access  Private
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const goal = await prisma.goal.findFirst({
    where: { id, userId }
  });

  if (!goal) {
    return res.status(404).json({
      success: false,
      message: 'Goal not found'
    });
  }

  await prisma.goal.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Goal deleted successfully'
  });
}));

export default router;