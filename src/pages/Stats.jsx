import { Link } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import { useFavorites } from "../context/FavoritesContext";
import { getStats, gradeNames, plural, priorityClass } from "../utils/tasks";

const taskForms = ["задача", "задачи", "задач"];

// так оценки сокращают в школьном журнале
const gradeShort = { 5: "отл.", 4: "хор.", 3: "удовл.", 2: "неуд." };

const deadlineTiles = [
    { key: "overdue", label: "Просрочено", hint: "срок уже прошёл" },
    { key: "today", label: "Сегодня", hint: "срок истекает сегодня" },
    { key: "week", label: "На неделе", hint: "в ближайшие 7 дней" },
    { key: "noDate", label: "Без срока", hint: "дата не указана" },
];

function WeekChart({ days }) {
    const max = Math.max(...days.map(day => day.count));
    const top = Math.max(max, 1);
    const maxIndex = days.findIndex(day => day.count === max);

    return (
        <>
            <div className="week-chart">
                <ul className="week-cols">
                    {days.map((day, index) => {
                        const isToday = index === days.length - 1;
                        const text = `${day.date}: ${day.count} ${plural(day.count, taskForms)}`;
                        return (
                            <li key={day.key} className={isToday ? "is-today" : undefined}>
                                <div className="week-plot" tabIndex={0} aria-label={text}>
                                    {day.count > 0 && (
                                        <span
                                            className="week-bar"
                                            style={{ height: `${(day.count / top) * 100}%` }}
                                        >
                                            {index === maxIndex && <b>{day.count}</b>}
                                        </span>
                                    )}
                                    <span className="week-tip" role="tooltip">{text}</span>
                                </div>
                                <span className="week-day">{isToday ? "сегодня" : day.label}</span>
                            </li>
                        );
                    })}
                </ul>
            </div>
            <details className="table-view">
                <summary>Показать таблицей</summary>
                <table>
                    <thead>
                        <tr><th>День</th><th>Выполнено задач</th></tr>
                    </thead>
                    <tbody>
                        {days.map(day => (
                            <tr key={day.key}><td>{day.date}</td><td>{day.count}</td></tr>
                        ))}
                    </tbody>
                </table>
            </details>
        </>
    );
}

function Stats() {
    const { tasks, visibleTasks } = useTasks();
    const { isFavorite } = useFavorites();
    const stats = getStats(tasks);
    const favorites = visibleTasks.filter(task => isFavorite(task.id)).length;

    if (stats.total === 0) {
        return (
            <main className="container">
                <header className="page-head">
                    <h1>Статистика</h1>
                </header>
                <p className="empty">
                    Здесь появятся итоги, когда в списке будут задачи.{" "}
                    <Link to="/">Добавить первую задачу</Link>
                </p>
            </main>
        );
    }

    return (
        <main className="container">
            <header className="page-head">
                <h1>Статистика</h1>
                <p className="page-note">Итоги по всем задачам, включая скрытые.</p>
            </header>

            <section className="stats-hero" aria-label="Выполнение">
                <div className="stats-hero-main">
                    <p className="hero-label">Выполнено</p>
                    <p className="hero-figure">{stats.percent}%</p>
                    <p className="hero-sub">
                        {stats.completed} из {stats.total} {plural(stats.total, taskForms)}
                    </p>
                    <div
                        className="meter"
                        role="progressbar"
                        aria-label="Доля выполненных задач"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={stats.percent}
                    >
                        <i style={{ width: `${stats.percent}%` }} />
                    </div>
                </div>
                <div className="grade" title="5 — от 85%, 4 — от 65%, 3 — от 40% выполненных задач">
                    <span className="grade-mark" aria-hidden="true">{stats.grade}</span>
                    <span className="grade-short" aria-hidden="true">{gradeShort[stats.grade]}</span>
                    <span className="sr-only">Оценка {stats.grade}, {gradeNames[stats.grade]}</span>
                </div>
            </section>

            <section className="stats-section">
                <h2>Сроки активных задач</h2>
                <div className="deadline-tiles">
                    {deadlineTiles.map(tile => (
                        <div
                            key={tile.key}
                            className={`deadline-tile tile-${tile.key}${stats.deadlines[tile.key] ? "" : " is-zero"}`}
                        >
                            <span className="tile-value">{stats.deadlines[tile.key]}</span>
                            <span className="tile-label">{tile.label}</span>
                            <span className="tile-hint">{tile.hint}</span>
                        </div>
                    ))}
                </div>
            </section>

            <section className="stats-section">
                <h2>По приоритетам</h2>
                <ul className="priority-rows">
                    {stats.byPriority.map(row => {
                        const share = row.total ? (row.completed / row.total) * 100 : 0;
                        return (
                            <li key={row.priority}>
                                <span className={`priority priority-${priorityClass[row.priority]}`}>
                                    {row.priority}
                                </span>
                                <span
                                    className="meter meter-thin"
                                    role="progressbar"
                                    aria-label={`${row.priority}: выполнено ${row.completed} из ${row.total}`}
                                    aria-valuemin={0}
                                    aria-valuemax={row.total}
                                    aria-valuenow={row.completed}
                                >
                                    <i style={{ width: `${share}%` }} />
                                </span>
                                <span className="priority-count">
                                    {row.total ? `${row.completed} из ${row.total}` : "нет задач"}
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="stats-section">
                <div className="section-head">
                    <h2>Выполнено за неделю</h2>
                    <p>{stats.doneThisWeek} {plural(stats.doneThisWeek, taskForms)} за 7 дней</p>
                </div>
                <WeekChart days={stats.lastWeek} />
            </section>

            <dl className="stats-facts">
                <div><dt>Активных</dt><dd>{stats.active}</dd></div>
                <div><dt>В избранном</dt><dd>{favorites}</dd></div>
                <div><dt>Скрытых</dt><dd>{stats.hidden}</dd></div>
            </dl>
        </main>
    )
}

export default Stats;
