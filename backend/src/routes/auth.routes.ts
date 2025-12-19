import express from 'express';
import { register, login } from '../controllers/auth.controller';
import { validateRegister, validateLogin, handleValidationErrors } from '../middleware/validation.middleware';

const router = express.Router();

router.post('/register', validateRegister, handleValidationErrors, register);
router.post('/login', validateLogin, handleValidationErrors, login);

export default router;