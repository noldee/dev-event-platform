import "server-only";

import Event from "@/database/event.model";
import connectDB from "@/lib/mongodb";

export async function getFeaturedEvents() {
  await connectDB();
  const events = await Event.find()
    .sort({ createdAt: -1 })
    .select("title image slug location date time")
    .lean()
    .exec();

  return events.map(({ title, image, slug, location, date, time }) => ({
    title,
    image,
    slug,
    location,
    date,
    time,
  }));
}

export async function getEventBySlug(slug: string) {
  await connectDB();
  const event = await Event.findOne({ slug }).lean().exec();

  if (!event) return null;

  return {
    id: event._id.toString(),
    slug: event.slug,
    description: event.description,
    image: event.image,
    overview: event.overview,
    date: event.date,
    time: event.time,
    location: event.location,
    mode: event.mode,
    agenda: [...event.agenda],
    audience: event.audience,
    tags: [...event.tags],
    organizer: event.organizer,
  };
}
