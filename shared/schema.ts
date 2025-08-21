import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User roles enum
export const userRoleEnum = pgEnum('user_role', ['student', 'tutor', 'admin']);

// Booking status enum
export const bookingStatusEnum = pgEnum('booking_status', [
  'draft', 'pending', 'approved', 'completed', 'cancelled_student', 
  'cancelled_tutor', 'rejected', 'expired_pending', 'paid_out'
]);

// Users table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: userRoleEnum("role").notNull().default('student'),
  bio: text("bio"),
  rating: decimal("rating", { precision: 3, scale: 2 }).default('0'),
  ratingCount: integer("rating_count").default(0),
  location: varchar("location"),
  timeZone: varchar("time_zone").default('UTC'),
  leadTimeHours: integer("lead_time_hours").default(24),
  bufferBefore: integer("buffer_before").default(0),
  bufferAfter: integer("buffer_after").default(15),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeConnectedAccountId: varchar("stripe_connected_account_id"),
  payoutsEnabled: boolean("payouts_enabled").default(false),
  detailsSubmitted: boolean("details_submitted").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Subjects table
export const subjects = pgTable("subjects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tutorId: varchar("tutor_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  code: varchar("code").notNull(), // e.g., 'math.algebra'
  name: varchar("name").notNull(), // e.g., 'Algebra'
  pricePerHour: decimal("price_per_hour", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Weekly availability table
export const weeklyAvailability = pgTable("weekly_availability", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tutorId: varchar("tutor_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  dayOfWeek: integer("day_of_week").notNull(), // 0-6 (Sunday-Saturday)
  startTime: varchar("start_time").notNull(), // e.g., "09:00"
  endTime: varchar("end_time").notNull(), // e.g., "12:00"
  slotIncrement: integer("slot_increment").default(30), // minutes
});

// Availability overrides table
export const availabilityOverrides = pgTable("availability_overrides", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tutorId: varchar("tutor_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  date: varchar("date").notNull(), // YYYY-MM-DD format
  addSlots: jsonb("add_slots").default([]), // array of time slots to add
  removeSlots: jsonb("remove_slots").default([]), // array of time slots to remove
});

// Bookings table
export const bookings = pgTable("bookings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tutorId: varchar("tutor_id").notNull().references(() => users.id),
  tutorName: varchar("tutor_name").notNull(),
  studentId: varchar("student_id").notNull().references(() => users.id),
  studentName: varchar("student_name").notNull(),
  subjectCode: varchar("subject_code").notNull(),
  subjectName: varchar("subject_name").notNull(),
  pricePerHour: decimal("price_per_hour", { precision: 10, scale: 2 }).notNull(),
  durationMinutes: integer("duration_minutes").notNull(),
  startAt: timestamp("start_at").notNull(),
  endAt: timestamp("end_at").notNull(),
  status: bookingStatusEnum("status").notNull().default('draft'),
  // Payment information
  paymentIntentId: varchar("payment_intent_id"),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }),
  platformFee: decimal("platform_fee", { precision: 10, scale: 2 }),
  transferAmount: decimal("transfer_amount", { precision: 10, scale: 2 }),
  currency: varchar("currency").default('USD'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_bookings_tutor_status_start").on(table.tutorId, table.status, table.startAt),
  index("idx_bookings_student_status_start").on(table.studentId, table.status, table.startAt),
  index("idx_bookings_tutor_start").on(table.tutorId, table.startAt),
]);

// Reviews table
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  bookingId: varchar("booking_id").notNull().references(() => bookings.id, { onDelete: 'cascade' }),
  tutorId: varchar("tutor_id").notNull().references(() => users.id),
  studentId: varchar("student_id").notNull().references(() => users.id),
  rating: integer("rating").notNull(), // 1-5
  comment: text("comment"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  subjects: many(subjects),
  weeklyAvailability: many(weeklyAvailability),
  availabilityOverrides: many(availabilityOverrides),
  tutorBookings: many(bookings, { relationName: 'tutorBookings' }),
  studentBookings: many(bookings, { relationName: 'studentBookings' }),
  tutorReviews: many(reviews, { relationName: 'tutorReviews' }),
  studentReviews: many(reviews, { relationName: 'studentReviews' }),
}));

export const subjectsRelations = relations(subjects, ({ one }) => ({
  tutor: one(users, {
    fields: [subjects.tutorId],
    references: [users.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  tutor: one(users, {
    fields: [bookings.tutorId],
    references: [users.id],
    relationName: 'tutorBookings',
  }),
  student: one(users, {
    fields: [bookings.studentId],
    references: [users.id],
    relationName: 'studentBookings',
  }),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  booking: one(bookings, {
    fields: [reviews.bookingId],
    references: [bookings.id],
  }),
  tutor: one(users, {
    fields: [reviews.tutorId],
    references: [users.id],
    relationName: 'tutorReviews',
  }),
  student: one(users, {
    fields: [reviews.studentId],
    references: [users.id],
    relationName: 'studentReviews',
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubjectSchema = createInsertSchema(subjects).omit({
  id: true,
  createdAt: true,
});

export const insertBookingSchema = createInsertSchema(bookings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertReviewSchema = createInsertSchema(reviews).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjects.$inferSelect;
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookings.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;
export type WeeklyAvailability = typeof weeklyAvailability.$inferSelect;
export type AvailabilityOverride = typeof availabilityOverrides.$inferSelect;
