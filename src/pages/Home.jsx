import { useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from '../components/TaskList';

import { useTasks } from "../context/TaskContext";
import { dateInWords, daysUntil, plural, sortModes, sortTasks } from "../utils/tasks";

const filters = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Выполненные' },
];

function Home() {
    const { visibleTasks } = useTasks();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState(() => localStorage.getItem('sort') ?? 'added');

    function changeSort(value) {
        setSort(value);
        localStorage.setItem('sort', value);
    }

    // фильтрация в реальном времени: список пересчитывается при каждом вводе
    const query = search.trim().toLowerCase();
    const filteredTasks = sortTasks(visibleTasks.filter(task => {
        const matchesFilter =
            filter === 'all' ||
            (filter === 'active' && !task.completed) ||
            (filter === 'completed' && task.completed);
        const matchesSearch = task.title.toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
    }), sort);

    const overdue = visibleTasks.filter(task =>
        !task.completed && daysUntil(task.dueDate) < 0).length;

    const emptyText = query
        ? `По запросу «${search.trim()}» ничего не найдено. Проверь написание или очисти поиск.`
        : filter === 'completed'
            ? "Выполненных задач пока нет. Отметь задачу галочкой, и она появится здесь."
            : "Список пуст. Запиши первую задачу в поле выше.";

    return (
        <main className="container">
            <header className="page-head">
                <p className="page-date">{dateInWords(new Date())}</p>
                <h1>Мои задачи</h1>
            </header>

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
                    Показано {filteredTasks.length} из {visibleTasks.length}
                    {query && <> по запросу <mark>{search.trim()}</mark></>}
                </p>
                {overdue > 0 && (
                    <button type="button" className="overdue-note" onClick={() => changeSort('due')}>
                        {overdue} {plural(overdue, ['задача просрочена', 'задачи просрочены', 'задач просрочено'])}
                        {sort !== 'due' && <span>показать первыми</span>}
                    </button>
                )}
            </div>

            <TaskList tasks={filteredTasks} emptyText={emptyText} />
        </main>
    )
}

export default Home;
