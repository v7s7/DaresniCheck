import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertSubjectSchema, insertBookingSchema, insertReviewSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Tutor routes
  app.get('/api/tutors', async (req, res) => {
    try {
      const { subject, minRating, maxPrice } = req.query;
      const filters: any = {};
      
      if (subject) filters.subject = subject as string;
      if (minRating) filters.minRating = parseFloat(minRating as string);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice as string);
      
      const tutors = await storage.getTutors(filters);
      res.json(tutors);
    } catch (error) {
      console.error("Error fetching tutors:", error);
      res.status(500).json({ message: "Failed to fetch tutors" });
    }
  });

  app.get('/api/tutors/:id', async (req, res) => {
    try {
      const tutor = await storage.getTutorById(req.params.id);
      if (!tutor) {
        return res.status(404).json({ message: "Tutor not found" });
      }
      
      const subjects = await storage.getSubjectsByTutor(req.params.id);
      const reviews = await storage.getReviewsByTutor(req.params.id);
      const availability = await storage.getWeeklyAvailability(req.params.id);
      
      res.json({ ...tutor, subjects, reviews, availability });
    } catch (error) {
      console.error("Error fetching tutor:", error);
      res.status(500).json({ message: "Failed to fetch tutor" });
    }
  });

  app.put('/api/tutors/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedUser = await storage.updateTutorProfile(userId, req.body);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating tutor profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Subject routes
  app.get('/api/subjects/:tutorId', async (req, res) => {
    try {
      const subjects = await storage.getSubjectsByTutor(req.params.tutorId);
      res.json(subjects);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ message: "Failed to fetch subjects" });
    }
  });

  app.post('/api/subjects', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = insertSubjectSchema.parse({ ...req.body, tutorId: userId });
      const subject = await storage.createSubject(validatedData);
      res.json(subject);
    } catch (error) {
      console.error("Error creating subject:", error);
      res.status(500).json({ message: "Failed to create subject" });
    }
  });

  // Booking routes
  app.post('/api/bookings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const bookingData = {
        ...req.body,
        studentId: userId,
        studentName: `${user.firstName} ${user.lastName}`,
        status: 'pending'
      };
      
      const validatedData = insertBookingSchema.parse(bookingData);
      const booking = await storage.createBooking(validatedData);
      res.json(booking);
    } catch (error) {
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  app.get('/api/bookings/student', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getBookingsByStudent(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching student bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get('/api/bookings/tutor', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const bookings = await storage.getBookingsByTutor(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching tutor bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  app.get('/api/bookings/pending', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const bookings = await storage.getPendingBookings(userId);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching pending bookings:", error);
      res.status(500).json({ message: "Failed to fetch pending bookings" });
    }
  });

  app.put('/api/bookings/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const booking = await storage.getBookingById(req.params.id);
      
      if (!booking || booking.tutorId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedBooking = await storage.updateBookingStatus(req.params.id, 'approved');
      res.json(updatedBooking);
    } catch (error) {
      console.error("Error approving booking:", error);
      res.status(500).json({ message: "Failed to approve booking" });
    }
  });

  app.put('/api/bookings/:id/reject', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const booking = await storage.getBookingById(req.params.id);
      
      if (!booking || booking.tutorId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedBooking = await storage.updateBookingStatus(req.params.id, 'rejected');
      res.json(updatedBooking);
    } catch (error) {
      console.error("Error rejecting booking:", error);
      res.status(500).json({ message: "Failed to reject booking" });
    }
  });

  // Review routes
  app.post('/api/reviews', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'student') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const reviewData = { ...req.body, studentId: userId };
      const validatedData = insertReviewSchema.parse(reviewData);
      const review = await storage.createReview(validatedData);
      res.json(review);
    } catch (error) {
      console.error("Error creating review:", error);
      res.status(500).json({ message: "Failed to create review" });
    }
  });

  // Availability routes
  app.get('/api/availability/:tutorId', async (req, res) => {
    try {
      const availability = await storage.getWeeklyAvailability(req.params.tutorId);
      res.json(availability);
    } catch (error) {
      console.error("Error fetching availability:", error);
      res.status(500).json({ message: "Failed to fetch availability" });
    }
  });

  app.put('/api/availability', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user || user.role !== 'tutor') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      await storage.setWeeklyAvailability(userId, req.body.availability);
      res.json({ message: "Availability updated successfully" });
    } catch (error) {
      console.error("Error updating availability:", error);
      res.status(500).json({ message: "Failed to update availability" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", isAuthenticated, async (req: any, res) => {
    try {
      const { amount, bookingId } = req.body;
      const userId = req.user.claims.sub;
      
      const booking = await storage.getBookingById(bookingId);
      if (!booking || booking.studentId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "usd",
        metadata: { bookingId },
      });
      
      // Update booking with payment intent
      await storage.updateBookingStatus(bookingId, 'pending', {
        paymentIntentId: paymentIntent.id,
        totalAmount: amount.toString(),
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (!user || user.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }
      
      // Get basic stats (simplified for now)
      const tutors = await storage.getTutors();
      const stats = {
        totalUsers: tutors.length,
        activeTutors: tutors.length,
        activeBookings: 0, // Would need additional query
        monthlyRevenue: 0, // Would need additional query
      };
      
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
