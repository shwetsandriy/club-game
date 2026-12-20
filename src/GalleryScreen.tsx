import { useEffect, useRef, useState } from "react";
import type { Cinematic } from "./engine";

function GalleryImage({
  image,
  title,
  lazy,
}: {
  image: string;
  title: string;
  lazy?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  return broken ? (
    <p>Ілюстрація недоступна.</p>
  ) : (
    <img
      loading={lazy ? "lazy" : "eager"}
      src={image}
      alt={lazy ? "" : title}
      onError={() => setBroken(true)}
    />
  );
}

export default function Gallery({
  illustrations,
  unlocked,
  back,
}: {
  illustrations: ReadonlyMap<string, Cinematic>;
  unlocked: string[];
  back: () => void;
}) {
  const [selected, setSelected] = useState<Cinematic>();
  const heading = useRef<HTMLHeadingElement>(null);
  const viewer = useRef<HTMLDialogElement>(null);
  const assets = [...illustrations.values()].filter((asset) => asset.unlock);
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    if (selected) viewer.current?.showModal();
  }, [selected]);
  return (
    <section className="end gallery">
      <button className="back-link" onClick={back}>
        ← До меню
      </button>
      <h1 ref={heading} tabIndex={-1}>
        Галерея
      </h1>
      {assets.length === 0 ? (
        <p>Ілюстрацій поки немає.</p>
      ) : (
        <div className="gallery-grid">
          {assets.map((asset) =>
            unlocked.includes(asset.id) ? (
              <button
                className="gallery-card"
                key={asset.id}
                onClick={() => setSelected(asset)}
              >
                <GalleryImage image={asset.image} title="" lazy />
                <span>{asset.title ?? "Сюжетна ілюстрація"}</span>
              </button>
            ) : (
              <div className="gallery-card locked" key={asset.id}>
                <span>Заблоковано</span>
              </div>
            ),
          )}
        </div>
      )}
      <dialog
        className="gallery-viewer"
        ref={viewer}
        aria-label={selected?.title ?? "Сюжетна ілюстрація"}
        onClose={() => setSelected(undefined)}
      >
        <button autoFocus onClick={() => viewer.current?.close()}>
          Закрити
        </button>
        {selected && (
          <GalleryImage
            key={selected.id}
            image={selected.image}
            title={selected.title ?? "Сюжетна ілюстрація"}
          />
        )}
      </dialog>
    </section>
  );
}
