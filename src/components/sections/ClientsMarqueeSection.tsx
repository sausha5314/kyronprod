import { TrendingUp } from 'lucide-react';
import {
  CLIENT_INSTAGRAM_ACCOUNTS,
  splitClientsIntoMarqueeRows,
  type ClientInstagramItem,
} from '@/data/reelsAndClients';

function ClientMarqueeCard({
  client,
  isClone,
}: {
  client: ClientInstagramItem;
  isClone: boolean;
}) {
  return (
    <article
      className="cli-card"
      data-client-id={client.id}
      role={isClone ? undefined : 'listitem'}
    >
      <div className="cli-card-top">
        <span
          className="cli-avatar"
          aria-hidden="true"
          style={{ backgroundColor: client.avatarBg }}
        >
          {client.initials}
        </span>
        <div className="cli-meta">
          <div className="cli-name">{client.brand}</div>
          <div className="cli-handle-line">
            {client.handle} · {client.industry}
          </div>
        </div>
      </div>
      <p className="cli-quote">&ldquo;{client.quote}&rdquo;</p>
      <div className="cli-card-foot">
        <span className="cli-deliv">{client.deliverables}</span>
        <a
          className="cli-ig-link"
          href={client.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${client.brand} (${client.handle}) on Instagram`}
          tabIndex={isClone ? -1 : undefined}
        >
          <TrendingUp size={11} strokeWidth={2.2} aria-hidden="true" />
          Instagram ↗
        </a>
      </div>
    </article>
  );
}

function ClientMarqueeRow({
  clients,
  direction,
  rowId,
  trackId,
}: {
  clients: ClientInstagramItem[];
  direction: 'left' | 'right';
  rowId: string;
  trackId: string;
}) {
  return (
    <div className={`cli-marquee-row dir-${direction}`} id={rowId}>
      <div className="cli-marquee-track" id={trackId}>
        <div className="cli-marquee-group" role="list">
          {clients.map(client => (
            <ClientMarqueeCard key={client.id} client={client} isClone={false} />
          ))}
        </div>
        <div className="cli-marquee-group" aria-hidden="true">
          {clients.map(client => (
            <ClientMarqueeCard key={`${client.id}-clone`} client={client} isClone={true} />
          ))}
        </div>
      </div>
    </div>
  );
}

export function ClientsMarqueeSection() {
  const [rowOne, rowTwo] = splitClientsIntoMarqueeRows(CLIENT_INSTAGRAM_ACCOUNTS);

  return (
    <>
      <div className="lp-stack-anchor" data-stack-anchor="testimonials" aria-hidden="true" />
      <section
        className="lp-sec lp-stack-card"
        id="testimonials"
        aria-labelledby="clients-ig-heading"
      >
        <div className="lp-stack-surface">
          <div className="cli-marquee-wrap">
            <header className="cli-marquee-head" data-reveal>
              <div>
                <div className="cli-marquee-kicker">05 · Clients on Instagram</div>
                <h2 className="cli-marquee-h2" id="clients-ig-heading">
                  Local brands shipping reels with us every week.
                </h2>
              </div>
              <p className="cli-marquee-sub">
                Hover any row to pause, or open any client profile directly on Instagram to see our shoots and campaigns live.
              </p>
            </header>

            <div
              className="cli-marquee-viewport"
              id="clientsMarqueeViewport"
              aria-label="Clients on Instagram"
            >
              <ClientMarqueeRow
                clients={rowOne}
                direction="left"
                rowId="clientsMarqueeRow1"
                trackId="clientsMarqueeTrack1"
              />
              <ClientMarqueeRow
                clients={rowTwo}
                direction="right"
                rowId="clientsMarqueeRow2"
                trackId="clientsMarqueeTrack2"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
