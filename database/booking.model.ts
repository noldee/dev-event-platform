import {
  Schema,
  model,
  models,
  type Document,
  type Model,
  type Types,
} from "mongoose";
import Event from "./event.model";

// TypeScript interface for Booking document
export interface IBooking extends Document {
  eventId: Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

// Practical email pattern (WHATWG/HTML5 spec), not a full RFC 5322 implementation
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

const BookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event", // Enables populate('eventId')
      required: [true, "Event ID is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true, // Case-insensitive duplicates and lookups
      validate: {
        validator: (email: string): boolean => EMAIL_REGEX.test(email),
        message: "Please provide a valid email address",
      },
    },
  },
  {
    timestamps: true, // Auto-generate createdAt and updatedAt
  },
);

// Pre-save hook: ensure the referenced event exists
BookingSchema.pre("save", async function () {
  // Skip the query when eventId is unchanged on an existing booking
  if (this.isNew || this.isModified("eventId")) {
    const eventExists = await Event.exists({ _id: this.eventId });
    if (!eventExists) {
      throw new Error(
        `Event with ID ${this.eventId.toString()} does not exist`,
      );
    }
    // Real DB errors propagate as-is instead of being masked as validation errors
  }
});

// Faster "bookings of an event" queries
BookingSchema.index({ eventId: 1 });

// Faster "bookings of a user" lookups
BookingSchema.index({ email: 1 });

// One booking per event per email (duplicates raise E11000)
BookingSchema.index(
  { eventId: 1, email: 1 },
  { unique: true, name: "uniq_event_email" },
);

// Reuse the compiled model across hot reloads, keeping the strict type
const Booking: Model<IBooking> =
  (models.Booking as Model<IBooking> | undefined) ??
  model<IBooking>("Booking", BookingSchema);

export default Booking;
