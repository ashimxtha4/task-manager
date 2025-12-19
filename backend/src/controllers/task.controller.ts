import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Task } from '../models/task.model';
import sequelize from '../config/database';

interface AuthRequest extends Request {
  user?: { id: number };
  query: {
    page?: string;
    limit?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
    priority?: string;
  };
}

export const getTasks = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '10');
    const offset = (page - 1) * limit;

    // Build where clause
    const whereClause: any = { user_id: userId };
    
    if (req.query.priority) {
      whereClause.priority = req.query.priority;
    }

    // Build order clause
    const order: any[] = [];
    if (req.query.sortBy === 'priority') {
      const priorityOrder = { 'low': 1, 'medium': 2, 'high': 3 };
      order.push([
        sequelize.literal(`CASE priority 
          WHEN 'high' THEN 1 
          WHEN 'medium' THEN 2 
          WHEN 'low' THEN 3 
          END`
        ),
        req.query.sortOrder || 'ASC'
      ]);
    } else if (req.query.sortBy === 'end_date') {
      order.push(['end_date', req.query.sortOrder || 'ASC']);
    } else {
      order.push(['created_at', 'DESC']);
    }

    const { count, rows: tasks } = await Task.findAndCountAll({
      where: whereClause,
      order,
      limit,
      offset,
    });

    // Mark overdue tasks
    const tasksWithOverdue = tasks.map(task => {
      const taskData = task.toJSON();
      return {
        ...taskData,
        isOverdue: new Date(taskData.end_date) < new Date(),
      };
    });

    res.json({
      tasks: tasksWithOverdue,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const createTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { title, description, priority, end_date } = req.body;

    const task = await Task.create({
      user_id: userId,
      title,
      description,
      priority,
      end_date: new Date(end_date),
    });

    res.status(201).json({
      message: 'Task created successfully',
      task,
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const taskId = parseInt(req.params.id);
    const { title, description, priority, end_date } = req.body;

    const task = await Task.findOne({
      where: { id: taskId, user_id: userId },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.update({
      title,
      description,
      priority,
      end_date: new Date(end_date),
    });

    res.json({
      message: 'Task updated successfully',
      task,
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const taskId = parseInt(req.params.id);

    const task = await Task.findOne({
      where: { id: taskId, user_id: userId },
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.destroy();

    res.json({
      message: 'Task deleted successfully',
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};