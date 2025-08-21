import {
  users,
  subjects,
  bookings,
  reviews,
  weeklyAvailability,
  availabilityOverrides,
  type User,
  type UpsertUser,
  type Subject,
  type InsertSubject,
  type Booking,
  type InsertBooking,
  type Review,
  type InsertReview,
  type WeeklyAvailability,
  type AvailabilityOverride,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, asc, sql, or } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeInfo: { customerId?: string; connectedAccountId?: string }): Promise<User>;
  getTotalUserCount(): Promise<number>;
  
  // Tutor operations
  getTutors(filters?: { subject?: string; minRating?: number; maxPrice?: number }): Promise<User[]>;
  getTutorById(id: string): Promise<User | undefined>;
  updateTutorProfile(userId: string, data: Partial<User>): Promise<User>;
  
  // Subject operations
  getSubjectsByTutor(tutorId: string): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  updateSubject(id: string, data: Partial<Subject>): Promise<Subject>;
  deleteSubject(id: string): Promise<void>;
  
  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBookingById(id: string): Promise<Booking | undefined>;
  getBookingsByStudent(studentId: string): Promise<Booking[]>;
  getBookingsByTutor(tutorId: string): Promise<Booking[]>;
  getAllBookings(): Promise<Booking[]>;
  getPendingBookings(tutorId: string): Promise<Booking[]>;
  updateBookingStatus(id: string, status: string, paymentData?: any): Promise<Booking>;
  
  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getReviewsByTutor(tutorId: string): Promise<Review[]>;
  updateTutorRating(tutorId: string): Promise<void>;
  
  // Availability operations
  getWeeklyAvailability(tutorId: string): Promise<WeeklyAvailability[]>;
  setWeeklyAvailability(tutorId: string, availability: Omit<WeeklyAvailability, 'id' | 'tutorId'>[]): Promise<void>;
  getAvailabilityOverrides(tutorId: string, startDate: string, endDate: string): Promise<AvailabilityOverride[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, stripeInfo: { customerId?: string; connectedAccountId?: string }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId: stripeInfo.customerId,
        stripeConnectedAccountId: stripeInfo.connectedAccountId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getTotalUserCount(): Promise<number> {
    const result = await db
      .select({ count: sql<number>`COUNT(*)::integer` })
      .from(users);
    return result[0].count;
  }

  // Tutor operations
  async getTutors(filters?: { subject?: string; minRating?: number; maxPrice?: number }): Promise<User[]> {
    const conditions = [eq(users.role, 'tutor')];
    
    if (filters?.minRating) {
      conditions.push(gte(users.rating, filters.minRating.toString()));
    }
    
    return await db
      .select()
      .from(users)
      .where(and(...conditions))
      .orderBy(desc(users.rating));
  }

  async getTutorById(id: string): Promise<User | undefined> {
    const [tutor] = await db.select().from(users).where(and(eq(users.id, id), eq(users.role, 'tutor')));
    return tutor;
  }

  async updateTutorProfile(userId: string, data: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Subject operations
  async getSubjectsByTutor(tutorId: string): Promise<Subject[]> {
    return await db.select().from(subjects).where(eq(subjects.tutorId, tutorId));
  }

  async createSubject(subject: InsertSubject): Promise<Subject> {
    const [newSubject] = await db.insert(subjects).values(subject).returning();
    return newSubject;
  }

  async updateSubject(id: string, data: Partial<Subject>): Promise<Subject> {
    const [subject] = await db
      .update(subjects)
      .set(data)
      .where(eq(subjects.id, id))
      .returning();
    return subject;
  }

  async deleteSubject(id: string): Promise<void> {
    await db.delete(subjects).where(eq(subjects.id, id));
  }

  // Booking operations
  async createBooking(booking: InsertBooking): Promise<Booking> {
    const [newBooking] = await db.insert(bookings).values(booking).returning();
    return newBooking;
  }

  async getBookingById(id: string): Promise<Booking | undefined> {
    const [booking] = await db.select().from(bookings).where(eq(bookings.id, id));
    return booking;
  }

  async getBookingsByStudent(studentId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.studentId, studentId))
      .orderBy(desc(bookings.startAt));
  }

  async getBookingsByTutor(tutorId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(eq(bookings.tutorId, tutorId))
      .orderBy(desc(bookings.startAt));
  }

  async getAllBookings(): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.startAt));
  }

  async getPendingBookings(tutorId: string): Promise<Booking[]> {
    return await db
      .select()
      .from(bookings)
      .where(and(eq(bookings.tutorId, tutorId), eq(bookings.status, 'pending')))
      .orderBy(asc(bookings.startAt));
  }

  async updateBookingStatus(id: string, status: string, paymentData?: any): Promise<Booking> {
    const updateData: any = { status, updatedAt: new Date() };
    if (paymentData) {
      Object.assign(updateData, paymentData);
    }
    
    const [booking] = await db
      .update(bookings)
      .set(updateData)
      .where(eq(bookings.id, id))
      .returning();
    return booking;
  }

  // Review operations
  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    await this.updateTutorRating(review.tutorId);
    return newReview;
  }

  async getReviewsByTutor(tutorId: string): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.tutorId, tutorId))
      .orderBy(desc(reviews.createdAt));
  }

  async updateTutorRating(tutorId: string): Promise<void> {
    const reviewStats = await db
      .select({
        avgRating: sql<number>`AVG(${reviews.rating})::numeric`,
        count: sql<number>`COUNT(*)::integer`,
      })
      .from(reviews)
      .where(eq(reviews.tutorId, tutorId));

    if (reviewStats.length > 0 && reviewStats[0].count > 0) {
      await db
        .update(users)
        .set({
          rating: reviewStats[0].avgRating.toString(),
          ratingCount: reviewStats[0].count,
          updatedAt: new Date(),
        })
        .where(eq(users.id, tutorId));
    }
  }

  // Availability operations
  async getWeeklyAvailability(tutorId: string): Promise<WeeklyAvailability[]> {
    return await db
      .select()
      .from(weeklyAvailability)
      .where(eq(weeklyAvailability.tutorId, tutorId))
      .orderBy(asc(weeklyAvailability.dayOfWeek), asc(weeklyAvailability.startTime));
  }

  async setWeeklyAvailability(tutorId: string, availability: Omit<WeeklyAvailability, 'id' | 'tutorId'>[]): Promise<void> {
    // Delete existing availability
    await db.delete(weeklyAvailability).where(eq(weeklyAvailability.tutorId, tutorId));
    
    // Insert new availability
    if (availability.length > 0) {
      await db.insert(weeklyAvailability).values(
        availability.map(slot => ({ ...slot, tutorId }))
      );
    }
  }

  async getAvailabilityOverrides(tutorId: string, startDate: string, endDate: string): Promise<AvailabilityOverride[]> {
    return await db
      .select()
      .from(availabilityOverrides)
      .where(
        and(
          eq(availabilityOverrides.tutorId, tutorId),
          gte(availabilityOverrides.date, startDate),
          lte(availabilityOverrides.date, endDate)
        )
      );
  }
}

export const storage = new DatabaseStorage();
