"use server";

import { Event } from "@/database";
import connectDB from "../mongodb";

export const getSimilarEventsBySlug = async (slug: string) => {
  try {
    await connectDB();
    const event = await Event.findOne({ slug });

    if (!event) return [];

    const similarEvents = await Event.find({
      _id: { $ne: event._id },
      tags: { $in: event.tags },
    })
      .select("title image slug location date time")
      .lean()
      .exec();

    return similarEvents.map(
      ({ title, image, slug, location, date, time }) => ({
        title,
        image,
        slug,
        location,
        date,
        time,
      }),
    );
  } catch {
    return [];
  }
};
