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
const noteValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Title must be between 1 and 200 characters'),
  body('content')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Content is required'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('favorite')
    .optional()
    .isBoolean()
    .withMessage('Favorite must be a boolean')
];

// @route   GET /api/notes
// @desc    Get all notes for authenticated user with filters and pagination
// @access  Private
router.get('/', 
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().trim(),
    query('favorite').optional().isBoolean().toBoolean(),
    query('tag').optional().trim(),
    query('sortBy').optional().isIn(['createdAt', 'updatedAt', 'title']),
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
      favorite,
      tag,
      sortBy = 'updatedAt',
      sortOrder = 'desc'
    } = req.query as PaginationQuery & { favorite?: boolean; tag?: string };

    // Build where clause
    const where: any = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (typeof favorite === 'boolean') {
      where.favorite = favorite;
    }

    if (tag) {
      where.tags = { has: tag };
    }

    // Calculate offset
    const offset = (page - 1) * limit;

    // Get total count for pagination
    const totalItems = await prisma.note.count({ where });

    // Get notes with pagination
    const notes = await prisma.note.findMany({
      where,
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
      message: 'Notes retrieved successfully',
      data: {
        notes,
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

// @route   GET /api/notes/tags
// @desc    Get all unique tags for user's notes
// @access  Private
router.get('/tags', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;

  const notes = await prisma.note.findMany({
    where: { userId },
    select: { tags: true }
  });

  // Extract all unique tags
  const allTags = notes.flatMap(note => note.tags);
  const uniqueTags = [...new Set(allTags)].sort();

  res.json({
    success: true,
    message: 'Tags retrieved successfully',
    data: uniqueTags
  });
}));

// @route   GET /api/notes/:id
// @desc    Get single note by ID
// @access  Private
router.get('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const note = await prisma.note.findFirst({
    where: { id, userId }
  });

  if (!note) {
    return res.status(404).json({
      success: false,
      message: 'Note not found'
    });
  }

  res.json({
    success: true,
    message: 'Note retrieved successfully',
    data: note
  });
}));

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post('/', noteValidation, asyncHandler(async (req: AuthRequest, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const userId = req.user?.id;
  const { title, content, tags, favorite } = req.body;

  const note = await prisma.note.create({
    data: {
      title,
      content,
      tags: tags || [],
      favorite: favorite || false,
      userId
    }
  });

  res.status(201).json({
    success: true,
    message: 'Note created successfully',
    data: note
  });
}));

// @route   PUT /api/notes/:id
// @desc    Update a note
// @access  Private
router.put('/:id', noteValidation, asyncHandler(async (req: AuthRequest, res) => {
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
  const { title, content, tags, favorite } = req.body;

  // Check if note exists and belongs to user
  const existingNote = await prisma.note.findFirst({
    where: { id, userId }
  });

  if (!existingNote) {
    return res.status(404).json({
      success: false,
      message: 'Note not found'
    });
  }

  const note = await prisma.note.update({
    where: { id },
    data: {
      title,
      content,
      tags: tags || [],
      favorite: favorite !== undefined ? favorite : existingNote.favorite
    }
  });

  res.json({
    success: true,
    message: 'Note updated successfully',
    data: note
  });
}));

// @route   PATCH /api/notes/:id/favorite
// @desc    Toggle note favorite status
// @access  Private
router.patch('/:id/favorite', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const existingNote = await prisma.note.findFirst({
    where: { id, userId }
  });

  if (!existingNote) {
    return res.status(404).json({
      success: false,
      message: 'Note not found'
    });
  }

  const note = await prisma.note.update({
    where: { id },
    data: {
      favorite: !existingNote.favorite
    }
  });

  res.json({
    success: true,
    message: `Note ${note.favorite ? 'added to' : 'removed from'} favorites`,
    data: note
  });
}));

// @route   DELETE /api/notes/:id
// @desc    Delete a note
// @access  Private
router.delete('/:id', asyncHandler(async (req: AuthRequest, res) => {
  const userId = req.user?.id;
  const { id } = req.params;

  const note = await prisma.note.findFirst({
    where: { id, userId }
  });

  if (!note) {
    return res.status(404).json({
      success: false,
      message: 'Note not found'
    });
  }

  await prisma.note.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Note deleted successfully'
  });
}));

// @route   DELETE /api/notes
// @desc    Delete multiple notes
// @access  Private
router.delete('/', 
  [body('noteIds').isArray().withMessage('Note IDs must be an array')],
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
    const { noteIds } = req.body;

    const result = await prisma.note.deleteMany({
      where: {
        id: { in: noteIds },
        userId
      }
    });

    res.json({
      success: true,
      message: `${result.count} note(s) deleted successfully`,
      data: { deletedCount: result.count }
    });
  })
);

export default router;