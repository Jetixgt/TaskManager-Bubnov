import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "reaction-results";
const MIN_DELAY = 1500;
const MAX_DELAY = 4000;

function loadResults() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

const messages = {
    idle: { title: "Нажми, чтобы начать", hint: "Когда поле станет зелёным, кликни как можно быстрее" },
    waiting: { title: "Жди зелёного...", hint: "Не нажимай раньше времени" },
    ready: { title: "Жми!", hint: "Прямо сейчас" },
    early: { title: "Слишком рано!", hint: "Нажми, чтобы попробовать ещё раз" },
    result: { title: "", hint: "Нажми, чтобы сыграть ещё раунд" },
};

function ReactionGame() {
    const [state, setState] = useState("idle");
    const [results, setResults] = useState(loadResults);
    const startRef = useRef(0);
    const timerRef = useRef(null);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(results));
    }, [results]);

    useEffect(() => () => clearTimeout(timerRef.current), []);

    const times = results.map(result => result.time);
    const last = results[0]?.time ?? null;
    const best = times.length ? Math.min(...times) : null;
    const average = times.length
        ? Math.round(times.reduce((sum, time) => sum + time, 0) / times.length)
        : null;

    function startRound() {
        setState("waiting");
        const delay = MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY);
        timerRef.current = setTimeout(() => {
            startRef.current = performance.now();
            setState("ready");
        }, delay);
    }

    function handleClick() {
        if (state === "waiting") {
            clearTimeout(timerRef.current);
            setState("early");
            return;
        }
        if (state === "ready") {
            const time = Math.round(performance.now() - startRef.current);
            setResults(prev => [{ id: Date.now(), time }, ...prev]);
            setState("result");
            return;
        }
        startRound();
    }

    function clearResults() {
        clearTimeout(timerRef.current);
        setResults([]);
        setState("idle");
    }

    const message = messages[state];

    return (
        <main className="container">
            <header className="page-head">
                <p className="page-kicker">Мини-игра</p>
                <h1>Reaction Game</h1>
                <p className="page-note">
                    Проверь скорость реакции: дождись зелёного поля и кликни. Все раунды сохраняются.
                </p>
            </header>

            <button type="button" className={`reaction-field is-${state}`} onClick={handleClick}>
                <span className="reaction-title">
                    {state === "result" ? `${last} мс` : message.title}
                </span>
                <span className="reaction-hint">{message.hint}</span>
            </button>

            <div className="stats reaction-stats">
                <div>
                    <h2>{best ?? "—"}</h2>
                    <p>Лучший, мс</p>
                </div>
                <div>
                    <h2>{last ?? "—"}</h2>
                    <p>Последний, мс</p>
                </div>
                <div>
                    <h2>{average ?? "—"}</h2>
                    <p>Среднее, мс</p>
                </div>
                <div>
                    <h2>{results.length}</h2>
                    <p>Раундов</p>
                </div>
            </div>

            <section className="reaction-history">
                <div className="reaction-history-head">
                    <h2>Предыдущие результаты</h2>
                    {results.length > 0 && (
                        <button type="button" className="ghost" onClick={clearResults}>
                            Очистить
                        </button>
                    )}
                </div>
                {results.length === 0 ? (
                    <p className="empty">Пока нет ни одного раунда.</p>
                ) : (
                    <ol className="reaction-list">
                        {results.map((result, index) => (
                            <li
                                key={result.id}
                                className={result.time === best ? "is-best" : undefined}
                            >
                                <span className="reaction-round">Раунд {results.length - index}</span>
                                <span className="reaction-bar">
                                    <i style={{ width: `${Math.min(100, (result.time / 600) * 100)}%` }} />
                                </span>
                                <b>{result.time} мс</b>
                                {result.time === best && <span className="reaction-badge">лучший</span>}
                            </li>
                        ))}
                    </ol>
                )}
            </section>
        </main>
    );
}

export default ReactionGame;
