import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware';
import { create, getById, list, remove, update } from './event.controller';

const router = Router();

router.post('/', authMiddleware.auth, authMiddleware.authorize('organizer'), create);

router.get('/', list);

router.get('/:id', getById); 
router.patch(
  '/:id',
  authMiddleware.auth,
  authMiddleware.authorize('organizer'),
  update
);

router.delete(
  '/:id',
  authMiddleware.auth,
  authMiddleware.authorize('organizer'),
  remove
);


export const eventRoute= router;