import { Schema, model, models, type Document, type Model } from "mongoose";

// TypeScript interface for Event document
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string; // Stored as ISO date (YYYY-MM-DD)
  time: string; // Stored as 24h "HH:mm"
  mode: string;
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

/** Converts a title into a URL-friendly slug (accent-safe: "Tecnología" -> "tecnologia"). */
function generateSlug(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "") // Strip diacritics instead of dropping the letter
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-") // Any run of non-alphanumerics -> single hyphen
    .replace(/^-+|-+$/g, ""); // Trim leading/trailing hyphens
}

/** Normalizes a date string to ISO format (YYYY-MM-DD). */
function normalizeDate(dateString: string): string {
  const input = dateString.trim();

  // Date-only ISO strings are kept as-is after checking they are real calendar dates
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const parsed = new Date(`${input}T00:00:00Z`);
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== input
    ) {
      throw new Error(`Invalid date: "${dateString}"`);
    }
    return input;
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date: "${dateString}"`);
  }

  // Local components avoid the off-by-one-day bug of toISOString() (UTC conversion)
  const yyyy = String(parsed.getFullYear()).padStart(4, "0");
  const mm = String(parsed.getMonth() + 1).padStart(2, "0");
  const dd = String(parsed.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** Normalizes "H:mm", "HH:mm", "h AM" or "h:mm PM" to 24h "HH:mm". */
function normalizeTime(timeString: string): string {
  const match = /^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i.exec(timeString.trim());
  if (!match) {
    throw new Error(`Invalid time: "${timeString}". Use HH:mm or h:mm AM/PM`);
  }

  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? "0");
  const period = match[3]?.toLowerCase();

  if (period) {
    // 12h clock only allows 1-12; then convert to 24h
    if (hours < 1 || hours > 12)
      throw new Error(`Invalid time: "${timeString}"`);
    if (period === "pm" && hours !== 12) hours += 12;
    if (period === "am" && hours === 12) hours = 0;
  }

  if (hours > 23 || minutes > 59) {
    throw new Error(`Invalid time: "${timeString}"`);
  }

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Array validator: at least one item and no blank entries. */
const nonEmptyStringArray = (label: string) => ({
  validator: (items: string[]): boolean =>
    Array.isArray(items) &&
    items.length > 0 &&
    items.every((item) => typeof item === "string" && item.trim().length > 0),
  message: `At least one ${label} is required and items cannot be blank`,
});

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [100, "Title cannot exceed 100 characters"],
    },
    // Generated in the pre-save hook (validation runs first, so it can't be `required`).
    // Uniqueness is declared once below via schema.index() to avoid a duplicate-index warning.
    slug: {
      type: String,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    overview: {
      type: String,
      required: [true, "Overview is required"],
      trim: true,
      maxlength: [500, "Overview cannot exceed 500 characters"],
    },
    image: {
      type: String,
      required: [true, "Image URL is required"],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    date: {
      type: String,
      required: [true, "Date is required"],
      trim: true, // Whitespace-only values fail `required`
    },
    time: {
      type: String,
      required: [true, "Time is required"],
      trim: true,
    },
    mode: {
      type: String,
      required: [true, "Mode is required"],
      trim: true,
      lowercase: true, // "Online" is accepted and stored as "online"
      enum: {
        values: ["online", "offline", "hybrid"],
        message: "Mode must be either online, offline, or hybrid",
      },
    },
    audience: {
      type: String,
      required: [true, "Audience is required"],
      trim: true,
    },
    agenda: {
      type: [String],
      required: [true, "Agenda is required"],
      validate: nonEmptyStringArray("agenda item"),
    },
    organizer: {
      type: String,
      required: [true, "Organizer is required"],
      trim: true,
    },
    tags: {
      type: [String],
      required: [true, "Tags are required"],
      validate: nonEmptyStringArray("tag"),
    },
  },
  {
    timestamps: true, // Auto-generate createdAt and updatedAt
  },
);

// Unique index on slug (single declaration)
EventSchema.index({ slug: 1 }, { unique: true });

// Compound index for common queries
EventSchema.index({ date: 1, mode: 1 });

// Pre-save hook: slug generation and date/time normalization
EventSchema.pre("save", function () {
  // Regenerate slug only for new documents or when the title changed
  if (this.isNew || this.isModified("title")) {
    const slug = generateSlug(this.title);
    if (!slug) {
      throw new Error("Title must contain at least one letter or number");
    }
    this.slug = slug;
  }

  if (this.isNew || this.isModified("date")) {
    this.date = normalizeDate(this.date);
  }

  if (this.isNew || this.isModified("time")) {
    this.time = normalizeTime(this.time);
  }
});

// Reuse the compiled model across hot reloads, keeping the strict type
const Event: Model<IEvent> =
  (models.Event as Model<IEvent> | undefined) ??
  model<IEvent>("Event", EventSchema);

export default Event;
