import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Artwork } from "./Artwork";
import { Dialogue, speeds, type Speed } from "./Dialogue";
import {
  activeCinematic,
  advance,
  compileEpisode,
  start,
  type Episode,
  type Progress,
} from "./engine";
import { readGallery, recordGallery } from "./gallery";
import { read, write } from "./persistence";
import script from "./story/episode-01.json";
import { personalize } from "./story/personalization";
import "../style.css";

const firstEpisode = compileEpisode(script);
const Gallery = lazy(() => import("./GalleryScreen"));
const settingsKey = "hotel.settings.v1";
type Screen = "menu" | "episodes" | "game" | "history" | "settings" | "gallery";

function loadSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(settingsKey) ?? "{}");
    return {
      font: [17, 19, 22, 25].includes(parsed.font) ? Number(parsed.font) : 19,
      speed: Object.hasOwn(speeds, parsed.speed)
        ? (parsed.speed as Speed)
        : ("instant" as Speed),
      still: parsed.still === true,
    };
  } catch {
    return { font: 19, still: false, speed: "instant" as Speed };
  }
}

export function App({ episode = firstEpisode }: { episode?: Episode } = {}) {
  const [loaded] = useState(() => read(episode));
  const [progress, setProgress] = useState(loaded.progress);
  const [warning, setWarning] = useState(loaded.warning);
  const [screen, setScreen] = useState<Screen>("menu");
  const [returnTo, setReturnTo] = useState<Screen>("menu");
  const [settings, setSettings] = useState(loadSettings);
  const [confirm, setConfirm] = useState(false);
  const [gallery, setGallery] = useState(readGallery);
  const heading = useRef<HTMLHeadingElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lastStep = useRef<Progress | null>(null);
  const node = progress && episode.nodes.get(progress.current);
  const finished = node?.kind === "episodeEnd";
  const cg =
    screen === "game" && progress
      ? activeCinematic(episode, progress)
      : undefined;
  useEffect(() => {
    if (loaded.progress)
      setGallery(recordGallery(episode, loaded.progress, readGallery()));
  }, [episode, loaded.progress]);
  const location =
    screen === "game" && node
      ? node.kind === "episodeEnd"
        ? "s5"
        : (node.background ?? node.scene.id)
      : screen === "settings" || screen === "history"
        ? "s4"
        : "menu";

  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [screen, node?.id]);

  useEffect(() => {
    const modal = dialog.current;
    if (!modal) return;
    if (confirm && !modal.open) modal.showModal();
    if (!confirm && modal.open) modal.close();
  }, [confirm]);

  function commit(next: Progress) {
    setProgress(next);
    setGallery(recordGallery(episode, next, gallery));
    setWarning(write(episode, next));
  }

  function begin() {
    setConfirm(false);
    commit(start(episode));
    setScreen("game");
  }

  function newGame() {
    if (progress) setConfirm(true);
    else begin();
  }

  function showSettings() {
    setReturnTo(screen);
    setScreen("settings");
  }

  function changeSettings(next: typeof settings) {
    setSettings(next);
    try {
      localStorage.setItem(settingsKey, JSON.stringify(next));
    } catch {
      setWarning("Налаштування діють у цій вкладці.");
    }
  }

  function step(option?: string) {
    if (!progress || lastStep.current === progress || confirm) return;
    const next = advance(episode, progress, option);
    if (next !== progress) {
      lastStep.current = progress;
      commit(next);
    }
  }

  function menu() {
    if (progress) setWarning(write(episode, progress));
    setScreen("menu");
  }

  return (
    <div
      className={`shell ${screen}-screen${screen === "game" && finished ? " finale" : ""}${settings.still ? " still" : ""}`}
      style={{ fontSize: settings.font }}
    >
      <Artwork
        location={location}
        cg={cg}
        episode={episode}
        node={screen === "game" && node ? node : undefined}
      />
      {screen === "menu" && (
        <section className="end cover">
          <div className="masthead">
            <h1 ref={heading} tabIndex={-1}>
              Готель для
              <br />
              <span>кінця світу</span>
            </h1>
          </div>
          <nav className="cover-actions" aria-label="Головне меню">
            {progress && (
              <button className="primary" onClick={() => setScreen("game")}>
                {finished ? "Підсумок серії" : "Продовжити"}
              </button>
            )}
            <button className={progress ? "" : "primary"} onClick={newGame}>
              Нова гра
            </button>
            <div className="menu-links">
              <button onClick={() => setScreen("gallery")}>Галерея</button>
              <button onClick={() => setScreen("episodes")}>Серії</button>
              <button onClick={showSettings}>Налаштування</button>
            </div>
          </nav>
        </section>
      )}
      {screen === "gallery" && (
        <Suspense fallback={<p role="status">Завантаження галереї…</p>}>
          <Gallery
            illustrations={episode.illustrations}
            unlocked={gallery}
            back={menu}
          />
        </Suspense>
      )}
      {screen === "episodes" && (
        <section className="end">
          <button className="back-link" onClick={menu}>
            ← До меню
          </button>
          <h1 ref={heading} tabIndex={-1}>
            Серії
          </h1>
          <button
            className="episode-ticket"
            onClick={() => (progress ? setScreen("game") : begin())}
          >
            <span>Серія I</span>
            <strong>{episode.title}</strong>
            <span aria-hidden="true">→</span>
          </button>
          <p>Наступні серії з’являться згодом.</p>
        </section>
      )}
      {screen === "game" &&
        node &&
        (node.kind === "episodeEnd" ? (
          <>
            <section className="end finale-panel">
              <h1 ref={heading} tabIndex={-1}>
                Порожній номер
              </h1>
              <p>Першу серію завершено.</p>
              <button className="primary" onClick={menu}>
                До головного меню
              </button>
              <button onClick={() => setScreen("history")}>Історія</button>
              <button onClick={newGame}>Зіграти знову</button>
            </section>
          </>
        ) : (
          <>
            <header>
              <button onClick={menu}>Меню</button>
              <span>{episode.title}</span>
              <button onClick={() => setScreen("history")}>Історія</button>
            </header>
            <div className="reading">
              <article key={node.id} className={node.kind}>
                <div className="place">{node.scene.title}</div>
                <h2
                  ref={heading}
                  tabIndex={-1}
                  className={
                    node.kind !== "choice" && node.speaker ? "" : "sr-only"
                  }
                >
                  {node.kind === "choice"
                    ? "Вибір"
                    : (node.speaker ?? "Опис сцени")}
                </h2>
                {node.kind === "choice" ? (
                  <>
                    <p>{personalize(node.text)}</p>
                    <div className="options">
                      {node.options.map((option) => (
                        <button key={option.id} onClick={() => step(option.id)}>
                          <span className="choice-marker" aria-hidden="true">
                            —
                          </span>
                          <span>{personalize(option.label)}</span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <Dialogue
                    text={personalize(node.text)}
                    speed={settings.still ? "instant" : settings.speed}
                    next={() => step()}
                  />
                )}
              </article>
              <footer>
                <button aria-label="Налаштування" onClick={showSettings}>
                  Aa
                </button>
              </footer>
            </div>
          </>
        ))}
      {screen === "history" && (
        <section className="log">
          <button className="back-link" onClick={() => setScreen("game")}>
            ← До гри
          </button>
          <h1 ref={heading} tabIndex={-1}>
            Історія
          </h1>
          {progress?.history.length ? (
            progress.history.map((entry) => {
              const item = episode.nodes.get(entry.id);
              if (!item || item.kind === "episodeEnd") return null;
              return (
                <p key={entry.id}>
                  {item.kind !== "choice" && item.speaker && (
                    <>
                      <b>{item.speaker}</b>
                      <br />
                    </>
                  )}
                  {personalize(item.text)}
                  {item.kind === "choice" && (
                    <>
                      <br />
                      <b>
                        {personalize(
                          item.options.find(
                            (option) => option.id === entry.option,
                          )?.label ?? "",
                        )}
                      </b>
                    </>
                  )}
                </p>
              );
            })
          ) : (
            <p>Тут з’являться прочитані діалоги й зроблені вибори.</p>
          )}
        </section>
      )}
      {screen === "settings" && (
        <section className="end settings">
          <button className="back-link" onClick={() => setScreen(returnTo)}>
            ← Назад
          </button>
          <h1 ref={heading} tabIndex={-1}>
            Налаштування
          </h1>
          <label>
            Швидкість тексту{" "}
            <select
              value={settings.speed}
              onChange={(event) =>
                changeSettings({
                  ...settings,
                  speed: event.target.value as Speed,
                })
              }
            >
              {Object.entries(speeds).map(([id, config]) => (
                <option key={id} value={id}>
                  {config.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Розмір тексту{" "}
            <select
              value={settings.font}
              onChange={(event) =>
                changeSettings({
                  ...settings,
                  font: Number(event.target.value),
                })
              }
            >
              {[17, 19, 22, 25].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.still}
              onChange={(event) =>
                changeSettings({ ...settings, still: event.target.checked })
              }
            />{" "}
            Менше анімацій
          </label>
        </section>
      )}
      <dialog
        ref={dialog}
        onCancel={() => setConfirm(false)}
        aria-labelledby="restart-title"
      >
        <h2 id="restart-title">Почати нову гру?</h2>
        <p>Поточний прогрес буде замінено.</p>
        <button autoFocus onClick={() => setConfirm(false)}>
          Скасувати
        </button>
        <button className="primary" onClick={begin}>
          Почати спочатку
        </button>
      </dialog>
      {warning && (
        <p className="warning" role="status">
          {warning}
        </p>
      )}
    </div>
  );
}
