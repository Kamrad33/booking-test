import { Router, Request, Response } from 'express';
import { bookingService } from '../services/bookingService';
import { CreateBookingSchema } from '../types/booking';

const router = Router();

/**
 * POST /bookings
 */
router.post('/', async (req: Request, res: Response) => {
    //TODO http handler
    try {
        const validationResult = CreateBookingSchema.safeDecode(req.body);

        // TODO Error middleware
        if (!validationResult.success) {
            return res
                .status(400)
                .json({
                    error: 'Bad request data',
                    details: validationResult.error.message,
                });
        }

        const bookingData = validationResult.data;

        const result = await bookingService.createBooking(bookingData);

        res
            .status(200)
            .json({
                body: {
                    result,
                },
            });
    } catch (error) {
        console.error('Error creating booking:', error);

        res.status(500).json({ 
            error: 'Failed to create booking',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

/**
 * GET /bookings/:id
 */
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const id: any = req.params.id;

        const booking = await bookingService.getBookingById(id);

        if (!booking) {
            return res.status(404).json({ error: 'Booking not found' });
        }

        res
            .status(200)
            .json(booking);
    } catch (error) {
        console.error('Error fetching booking:', error);

        res.status(500).json({ 
            error: 'Failed to fetch booking',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});

export default router;