import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { cancel, create, list } from './booking.controller';

const router = Router();

router.post('/', authMiddleware.auth, create);

router.get('/', authMiddleware.auth, list);

router.patch('/:id/cancel', authMiddleware.auth, cancel);
export const bookingRoute = router;