import express from 'express';
import {
    getAllUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser
} from '../controllers/usercontroller.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = express.Router();
// Apply middleware to all routes in this router
router.use(authenticateToken);
router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
