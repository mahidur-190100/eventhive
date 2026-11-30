import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { create, list } from './booking.controller';

const router = Router();

router.post('/', authMiddleware.auth, create);

router.get('/', authMiddleware.auth, list);

export const bookingRoute = router;