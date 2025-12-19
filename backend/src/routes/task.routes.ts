import express from 'express';
import { getTasks, createTask, updateTask, deleteTask } from '../controllers/task.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { validateTask, handleValidationErrors } from '../middleware/validation.middleware';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getTasks);
router.post('/', validateTask, handleValidationErrors, createTask);
router.put('/:id', validateTask, handleValidationErrors, updateTask);
router.delete('/:id', deleteTask);

export default router;