import { useEffect, useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from '../components/TaskList';
import WeekStrip from "../components/WeekStrip";

import { useTasks } from "../context/TaskContext";
import {
    TASK_GROUPS, dateInWords, daysUntil, formatShortDate, groupOf, plural, sortModes, sortTasks,
} from "../utils/tasks";

const filters = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Выполненные' },
];

const taskForms = ['задачи', 'задач', 'задач'];

function loadSort() {
    const saved = localStorage.getItem('sort');
    return sortModes.some(mode => mode.value === saved) ? saved : 'due';
}

function Home() {
    const { visibleTasks, clearCompleted } = useTasks();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState(loadSort);
    const [day, setDay] = useState(null);
    const [confirmClear, setConfirmClear] = useState(false);

    // кнопка «Очистить выполненные» ждёт второго нажатия 5 секунд
    useEffect(() => {
        if (!confirmClear) return;
        const timer = setTimeout(() => setConfirmClear(false), 5000);
        return () => clearTimeout(timer);
    }, [confirmClear]);

    function changeSort(value) {
        setSort(value);
        localStorage.setItem('sort', value);
    }

    function handleClear() {
        if (!confirmClear) {
            setConfirmClear(true);
            return;
        }
        clearCompleted();
        setConfirmClear(false);
    }

    // фильтрация в реальном времени: список пересчитывается при каждом вводе
    const query = search.trim().toLowerCase();
    const filteredTasks = sortTasks(visibleTasks.filter(task => {
        const matchesFilter =
            filter === 'all' ||
            (filter === 'active' && !task.completed) ||
            (filter === 'completed' && task.completed);
        const matchesSearch = task.title.toLowerCase().includes(query);
        const matchesDay = !day || task.dueDate === day;
        return matchesFilter && matchesSearch && matchesDay;
    }), sort);

    const total = visibleTasks.length;
    const doneCount = visibleTasks.filter(task => task.completed).length;
    const percent = total ? Math.round((doneCount / total) * 100) : 0;
    const overdue = visibleTasks.filter(task =>
        !task.completed && daysUntil(task.dueDate) < 0).length;

    const emptyText = query
        ? `По запросу «${search.trim()}» ничего не найдено. Проверь написание или очисти поиск.`
        : day
            ? `На ${formatShortDate(day)} задач нет. Выбери другой день или сними фильтр.`
            : filter === 'completed'
                ? "Выполненных задач пока нет. Отметь задачу галочкой, и она появится здесь."
                : "Список пуст. Запиши первую задачу и поставь ей срок.";

    const groups = sort === 'due' && filteredTasks.length > 0
        ? TASK_GROUPS
            .map(group => ({ ...group, tasks: filteredTasks.filter(task => groupOf(task) === group.id) }))
            .filter(group => group.tasks.length > 0)
        : null;

    return (
        <main className="container">
            <header className="page-head home-head">
                <div>
                    <p className="page-date">{dateInWords(new Date())}</p>
                    <h1>Мои задачи</h1>
                </div>
                {total > 0 && (
                    <div className="home-progress">
                        <p>Сделано {doneCount} из {total} {plural(total, taskForms)}</p>
                        <div className="home-progress-row">
                            <span
                                className="meter"
                                role="progressbar"
                                aria-label="Доля выполненных задач"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={percent}
                            >
                                <i style={{ width: `${percent}%` }} />
                            </span>
                            <b>{percent}%</b>
                        </div>
                    </div>
                )}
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
                        placeholder="Поиск по названию"
                        value={search}
                        onChange={e => setSearch(e.target.value)} />
                    {search && (
                        <button type="button" className="search-clear"
                            onClick={() => setSearch('')} aria-label="Очистить поиск">
                            ✕
                        </button>
                    )}
                </label>

                <div className="filters" role="group" aria-label="Показать задачи">
                    {filters.map(item => (
                        <button
                            key={item.value}
                            className={filter === item.value ? 'chip active' : 'chip'}
                            aria-pressed={filter === item.value}
                            onClick={() => setFilter(item.value)}>
                            {item.label}
                        </button>
                    ))}
                </div>

                <label className="sort">
                    <span>Сортировка</span>
                    <select value={sort} onChange={e => changeSort(e.target.value)}>
                        {sortModes.map(mode => (
                            <option key={mode.value} value={mode.value}>{mode.label}</option>
                        ))}
                    </select>
                </label>
            </div>

            <div className="list-head">
                <p className="result-count">
                    Показано {filteredTasks.length} из {total}
                    {query && <> по запросу <mark>{search.trim()}</mark></>}
                    {day && (
                        <button type="button" className="tag-clear" onClick={() => setDay(null)}
                            aria-label={`Снять фильтр по дню ${formatShortDate(day)}`}>
                            срок {formatShortDate(day)} ✕
                        </button>
                    )}
                </p>
                <div className="list-actions">
                    {overdue > 0 && (
                        <button type="button" className="overdue-note" onClick={() => changeSort('due')}>
                            {overdue} {plural(overdue, ['задача просрочена', 'задачи просрочены', 'задач просрочено'])}
                            {sort !== 'due' && <span>показать первыми</span>}
                        </button>
                    )}
                    {doneCount > 0 && (
                        <button
                            type="button"
                            className={confirmClear ? 'clear-done is-confirm' : 'text clear-done'}
                            onClick={handleClear}
                        >
                            {confirmClear
                                ? `Удалить ${doneCount} ${plural(doneCount, ['выполненную', 'выполненные', 'выполненных'])}? Нажми ещё раз`
                                : 'Очистить выполненные'}
                        </button>
                    )}
                </div>
            </div>

            {groups ? (
                groups.map(group => (
                    <section key={group.id} className={`task-group group-${group.id}`}>
                        <h2>
                            {group.title}
                            <span>{group.tasks.length}</span>
                        </h2>
                        <TaskList tasks={group.tasks} />
                    </section>
                ))
            ) : (
                <TaskList tasks={filteredTasks} emptyText={emptyText} />
            )}
        </main>
    )
}

export default Home;
