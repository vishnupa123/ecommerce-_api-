import express from 'express';
import { registerUser, loginUser } from '../controllers/authController.js';
import { validateRegister, validateLogin } from '../validators/authValidator.js';
import { validateResult } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post('/register', validateRegister, validateResult, registerUser);
router.post('/login', validateLogin, validateResult, loginUser); // 

export default router;