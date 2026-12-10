import EventCard from "@/components/EventCard";
import ExploreBtn from "@/components/ExploreBtn";
import { getFeaturedEvents } from "@/lib/data/event.data";
import { cacheLife } from "next/cache";

const Page = async () => {
  "use cache";
  cacheLife("hours");
  const events = await getFeaturedEvents();

  return (
    <section>
      <h1 className="text-center">
        The Hub for Every Dev <br /> Event You Mustn't Miss
      </h1>
      <p className="text-center mt-5">
        Hackathons, meetups, conferences, all in one place.
      </p>
      <ExploreBtn />

      <div className="mt-20 space-y-7">
        <h3>Featured Events</h3>

        <ul className="events">
          {events.length > 0 &&
            events.map((event) => (
              <li key={event.slug} className="list-none">
                <EventCard {...event} />
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
};

export default Page;
