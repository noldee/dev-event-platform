import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Event from "@/database/event.model";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 200;

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
): Promise<NextResponse> {
  try {
    const { slug } = await params;

    // Validate the slug before querying the database.
    if (
      typeof slug !== "string" ||
      slug.length > MAX_SLUG_LENGTH ||
      !SLUG_PATTERN.test(slug)
    ) {
      return NextResponse.json(
        { message: "Missing or invalid event slug" },
        { status: 400 },
      );
    }

    await connectDB();

    // Fetch the event as a plain JavaScript object.
    const event = await Event.findOne({ slug }).lean().exec();

    if (!event) {
      return NextResponse.json({ message: "Event not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Event fetched successfully",
        event,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    // Log internal errors without exposing sensitive details.
    console.error("[GET /api/events/[slug]]", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
