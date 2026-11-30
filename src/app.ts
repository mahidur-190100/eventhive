import express, { type Request, type Response } from 'express';
import { errorHandler } from './middleware/error.middleware';
import { authRouter } from './modules/auth/auth.route';
import { authMiddleware } from './middleware/auth.middleware';
import { eventRoute } from './modules/event/event.route';
import { bookingRoute } from './modules/booking/booking.route';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'This is root route',
  });
});
 
app.use('/api/v1/auth', authRouter );
app.use('/api/v1/events', eventRoute);  

// temporary test route
app.get('/api/v1/test-auth', authMiddleware.auth, (req: Request, res: Response) => {
  res.json({ success: true, user: req.user });
});


app.use('/api/v1/bookings', bookingRoute);

app.use(errorHandler);

export default app;