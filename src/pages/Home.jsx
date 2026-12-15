import { useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import WeekStrip from "../components/WeekStrip";
import { useTasks } from "../context/TaskContext";
import { GROUPS, groupOf, plural, shortDate } from "../utils/dates";

const filters = [
    { value: "all", label: "Все" },
    { value: "active", label: "Активные" },
    { value: "completed", label: "Выполненные" },
];

const sorts = [
    { value: "deadline", label: "По сроку" },
    { value: "priority", label: "По приоритету" },
    { value: "title", label: "По названию" },
    { value: "new", label: "Сначала новые" },
];

const priorityWeight = { "Высокий": 0, "Средний": 1, "Низкий": 2 };

// задачи без срока уходят в конец при сортировке по сроку
function compareDeadline(a, b) {
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
}

const comparators = {
    deadline: (a, b) => compareDeadline(a, b) || priorityWeight[a.priority] - priorityWeight[b.priority],
    priority: (a, b) => priorityWeight[a.priority] - priorityWeight[b.priority] || compareDeadline(a, b),
    title: (a, b) => a.title.localeCompare(b.title, "ru"),
    new: (a, b) => b.id - a.id,
};

function Home() {
    const { visibleTasks, clearCompleted } = useTasks();
    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("deadline");
    const [day, setDay] = useState(null);
    const [confirmClear, setConfirmClear] = useState(false);

    // фильтрация в реальном времени: список пересчитывается при каждом вводе
    const query = search.trim().toLowerCase();
    const filteredTasks = visibleTasks
        .filter(task => {
            const matchesFilter =
                filter === "all" ||
                (filter === "active" && !task.completed) ||
                (filter === "completed" && task.completed);
            const matchesSearch = task.title.toLowerCase().includes(query);
            const matchesDay = !day || task.deadline === day;
            return matchesFilter && matchesSearch && matchesDay;
        })
        .sort(comparators[sort]);

    const doneCount = visibleTasks.filter(task => task.completed).length;
    const total = visibleTasks.length;
    const percent = total ? Math.round((doneCount / total) * 100) : 0;

    const today = new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });

    const emptyText = query
        ? `По запросу «${search.trim()}» ничего не найдено`
        : day
            ? `На ${shortDate(day)} задач нет`
            : "Список пуст. Запиши первую задачу и поставь ей срок.";

    function handleClear() {
        if (!confirmClear) {
            setConfirmClear(true);
            setTimeout(() => setConfirmClear(false), 5000);
            return;
        }
        clearCompleted();
        setConfirmClear(false);
    }

    return (
        <main className="container">
            <header className="page-head home-head">
                <div>
                    <h1 className="today-title">{today}</h1>
                    <p className="page-note">
                        {total === 0
                            ? "Задач пока нет"
                            : `Сделано ${doneCount} из ${total} ${plural(total, "задачи", "задач", "задач")}`}
                    </p>
                </div>
                <div className="progress" aria-label={`Выполнено ${percent}%`}>
                    <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${percent}%` }} />
                    </div>
                    <b>{percent}%</b>
                </div>
            </header>

            <WeekStrip tasks={visibleTasks} selectedDay={day} onSelect={setDay} />

            <TaskForm />

            <div className="toolbar">
                <label className="search-box">
                    <span className="search-icon" aria-hidden="true">⌕</span>
                    <input
                        className="search"
                        type="search"
                        aria-label="Поиск задач по названию"
                        placeholder="Найти задачу"
                        value={search}
                        onChange={e => setSearch(e.target.value)} />
                    {search && (
                        <button type="button" className="search-clear"
                            onClick={() => setSearch("")} aria-label="Очистить поиск">
                            ✕
                        </button>
                    )}
                </label>

                <div className="filters">
                    {filters.map(item => (
                        <button
                            key={item.value}
                            className={filter === item.value ? "chip active" : "chip"}
                            onClick={() => setFilter(item.value)}>
                            {item.label}
                        </button>
                    ))}
                </div>

                <label className="sort-box">
                    <span>Сортировка</span>
                    <select value={sort} onChange={e => setSort(e.target.value)}>
                        {sorts.map(item => (
                            <option key={item.value} value={item.value}>{item.label}</option>
                        ))}
                    </select>
                </label>
            </div>

            <div className="result-line">
                <p className="result-count">
                    Показано {filteredTasks.length} из {total}
                    {day && (
                        <button type="button" className="tag-clear" onClick={() => setDay(null)}>
                            срок {shortDate(day)} ✕
                        </button>
                    )}
                </p>
                {doneCount > 0 && (
                    <button
                        type="button"
                        className={confirmClear ? "danger is-confirm" : "ghost"}
                        onClick={handleClear}
                    >
                        {confirmClear ? `Удалить ${doneCount} выполн.? Нажми ещё раз` : "Очистить выполненные"}
                    </button>
                )}
            </div>

            {sort === "deadline" && filteredTasks.length > 0 ? (
                GROUPS.map(group => {
                    const groupTasks = filteredTasks.filter(task => groupOf(task) === group.id);
                    if (groupTasks.length === 0) return null;
                    return (
                        <section key={group.id} className={`task-group group-${group.id}`}>
                            <h2>
                                {group.title}
                                <span>{groupTasks.length}</span>
                            </h2>
                            <TaskList tasks={groupTasks} />
                        </section>
                    );
                })
            ) : (
                <TaskList tasks={filteredTasks} emptyText={emptyText} />
            )}
        </main>
    );
}

export default Home;
