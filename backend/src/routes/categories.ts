import express from 'express';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../types';

const router = express.Router();
const prisma = new PrismaClient();

// All routes are protected
router.use(authenticateToken);

// Validation rules
const categoryValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Name must be between 1 and 50 characters'),
  body('color')
    .optional()
    .matches(/^#[0-9A-F]{6}$/i)
    .withMessage('Color must be a valid hex color code'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must not exceed 200 characters')
];

// @route   GET /api/categories
// @desc    Get all categories for authenticated user
// @access  Private
router.get('/', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;

  const categories = await prisma.category.findMany({
    where: { userId },
    include: {
      _count: {
        select: { tasks: true }
      }
    },
    orderBy: { createdAt: 'asc' }
  });

  res.json({
    success: true,
    message: 'Categories retrieved successfully',
    data: categories
  });
}));

// @route   GET /api/categories/:id
// @desc    Get single category by ID with associated tasks
// @access  Private
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const category = await prisma.category.findFirst({
    where: { id, userId },
    include: {
      tasks: {
        orderBy: { createdAt: 'desc' },
        take: 10 // Limit to recent 10 tasks
      },
      _count: {
        select: { tasks: true }
      }
    }
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  res.json({
    success: true,
    message: 'Category retrieved successfully',
    data: category
  });
}));

// @route   POST /api/categories
// @desc    Create a new category
// @access  Private
router.post('/', categoryValidation, asyncHandler(async (req: AuthRequest, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const userId = req.user?.id;
  const { name, color, description } = req.body;

  // Check if category name already exists for this user
  const existingCategory = await prisma.category.findFirst({
    where: {
      name: { equals: name, mode: 'insensitive' },
      userId
    }
  });

  if (existingCategory) {
    return res.status(400).json({
      success: false,
      message: 'Category with this name already exists'
    });
  }

  const category = await prisma.category.create({
    data: {
      name,
      color: color || '#3B82F6',
      description,
      userId
    },
    include: {
      _count: {
        select: { tasks: true }
      }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully',
    data: category
  });
}));

// @route   PUT /api/categories/:id
// @desc    Update a category
// @access  Private
router.put('/:id', categoryValidation, asyncHandler(async (req: AuthRequest, res) => {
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
  const { name, color, description } = req.body;

  // Check if category exists and belongs to user
  const existingCategory = await prisma.category.findFirst({
    where: { id, userId }
  });

  if (!existingCategory) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  // Check if new name conflicts with existing category (excluding current one)
  if (name !== existingCategory.name) {
    const nameConflict = await prisma.category.findFirst({
      where: {
        name: { equals: name, mode: 'insensitive' },
        userId,
        NOT: { id }
      }
    });

    if (nameConflict) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }
  }

  const category = await prisma.category.update({
    where: { id },
    data: {
      name,
      color,
      description
    },
    include: {
      _count: {
        select: { tasks: true }
      }
    }
  });

  res.json({
    success: true,
    message: 'Category updated successfully',
    data: category
  });
}));

// @route   DELETE /api/categories/:id
// @desc    Delete a category
// @access  Private
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const category = await prisma.category.findFirst({
    where: { id, userId },
    include: {
      _count: {
        select: { tasks: true }
      }
    }
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  // Check if category has associated tasks
  if (category._count.tasks > 0) {
    return res.status(400).json({
      success: false,
      message: `Cannot delete category with ${category._count.tasks} associated task(s). Please move or delete the tasks first.`,
      data: { taskCount: category._count.tasks }
    });
  }

  await prisma.category.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Category deleted successfully'
  });
}));

// @route   DELETE /api/categories/:id/force
// @desc    Force delete a category and unassign all tasks
// @access  Private
router.delete('/:id/force', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const category = await prisma.category.findFirst({
    where: { id, userId },
    include: {
      _count: {
        select: { tasks: true }
      }
    }
  });

  if (!category) {
    return res.status(404).json({
      success: false,
      message: 'Category not found'
    });
  }

  // Use transaction to ensure data consistency
  await prisma.$transaction(async (tx) => {
    // First, update all tasks to remove the category
    await tx.task.updateMany({
      where: { categoryId: id, userId },
      data: { categoryId: null }
    });

    // Then delete the category
    await tx.category.delete({
      where: { id }
    });
  });

  res.json({
    success: true,
    message: `Category deleted successfully. ${category._count.tasks} task(s) were unassigned from this category.`,
    data: { unassignedTasks: category._count.tasks }
  });
}));

// @route   GET /api/categories/stats
// @desc    Get category statistics
// @access  Private
router.get('/stats', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;

  const categories = await prisma.category.findMany({
    where: { userId },
    include: {
      tasks: {
        select: {
          completed: true,
          priority: true,
          status: true
        }
      }
    }
  });

  const categoryStats = categories.map(category => {
    const totalTasks = category.tasks.length;
    const completedTasks = category.tasks.filter(task => task.completed).length;
    const priorityBreakdown = {
      LOW: category.tasks.filter(task => task.priority === 'LOW').length,
      MEDIUM: category.tasks.filter(task => task.priority === 'MEDIUM').length,
      HIGH: category.tasks.filter(task => task.priority === 'HIGH').length,
      URGENT: category.tasks.filter(task => task.priority === 'URGENT').length,
    };
    const statusBreakdown = {
      TODO: category.tasks.filter(task => task.status === 'TODO').length,
      IN_PROGRESS: category.tasks.filter(task => task.status === 'IN_PROGRESS').length,
      REVIEW: category.tasks.filter(task => task.status === 'REVIEW').length,
      DONE: category.tasks.filter(task => task.status === 'DONE').length,
    };

    return {
      id: category.id,
      name: category.name,
      color: category.color,
      totalTasks,
      completedTasks,
      completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
      priorityBreakdown,
      statusBreakdown
    };
  });

  res.json({
    success: true,
    message: 'Category statistics retrieved successfully',
    data: categoryStats
  });
}));

export default router;