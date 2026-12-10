export default function LoadingEventDetails() {
  return (
    <section
      id="event"
      role="status"
      aria-label="Loading event details"
      aria-busy="true"
    >
      <div className="header">
        <div className="h-10 w-2/3 animate-pulse rounded bg-dark-100" />
        <div className="h-5 w-2/3 animate-pulse rounded bg-dark-100" />
      </div>

      <div className="details">
        <div className="content">
          <div className="h-[457px] w-full animate-pulse rounded-lg bg-dark-100" />
          <div className="h-24 w-full animate-pulse rounded bg-dark-100" />
          <div className="h-40 w-full animate-pulse rounded bg-dark-100" />
        </div>
        <aside className="booking">
          <div className="signup-card">
            <div className="h-8 w-2/3 animate-pulse rounded bg-dark-200" />
            <div className="h-24 w-full animate-pulse rounded bg-dark-200" />
          </div>
        </aside>
      </div>
    </section>
  );
}
