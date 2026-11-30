import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { create } from './booking.controller';

const router = Router();

router.post('/', authMiddleware.auth, create);

export const bookingRoute = router;