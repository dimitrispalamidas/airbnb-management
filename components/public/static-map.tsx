type Props = {
  lat: number;
  lng: number;
  label: string;
};

export function StaticMap({ lat, lng, label }: Props) {
  const zoom = 13;
  const tileSize = 256;
  const xtile = ((lng + 180) / 360) * Math.pow(2, zoom);
  const ytile =
    ((1 -
      Math.log(
        Math.tan((lat * Math.PI) / 180) +
          1 / Math.cos((lat * Math.PI) / 180),
      ) /
        Math.PI) /
      2) *
    Math.pow(2, zoom);
  const tileX = Math.floor(xtile);
  const tileY = Math.floor(ytile);
  const offsetX = (xtile - tileX) * tileSize;
  const offsetY = (ytile - tileY) * tileSize;

  const tiles = [-1, 0, 1].flatMap((dy) =>
    [-1, 0, 1].map((dx) => ({
      dx,
      dy,
      url: `https://tile.openstreetmap.org/${zoom}/${tileX + dx}/${tileY + dy}.png`,
    })),
  );

  return (
    <div
      className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-muted)]"
      role="img"
      aria-label={`Map: ${label}`}
    >
      <div
        className="absolute"
        style={{
          width: tileSize * 3,
          height: tileSize * 3,
          left: `calc(50% - ${offsetX + tileSize / 2}px)`,
          top: `calc(50% - ${offsetY + tileSize / 2}px)`,
        }}
      >
        {tiles.map((tile) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${tile.dx}-${tile.dy}`}
            src={tile.url}
            alt=""
            width={tileSize}
            height={tileSize}
            loading="lazy"
            className="absolute select-none"
            style={{
              left: (tile.dx + 1) * tileSize,
              top: (tile.dy + 1) * tileSize,
            }}
          />
        ))}
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-full">
        <div className="flex flex-col items-center">
          <div className="rounded-full bg-[var(--color-accent)] px-3 py-1 text-xs font-medium text-white shadow">
            {label}
          </div>
          <div className="mt-1 h-3 w-3 rotate-45 bg-[var(--color-accent)]" />
        </div>
      </div>
      <div className="absolute bottom-2 right-2 rounded bg-white/85 px-2 py-0.5 text-[10px] text-[var(--color-muted-foreground)]">
        © OpenStreetMap
      </div>
    </div>
  );
}
