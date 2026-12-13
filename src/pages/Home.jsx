import { useState } from "react";
import TaskForm from "../components/TaskForm";
import TaskList from '../components/TaskList';

import { useTasks } from "../context/TaskContext";

const filters = [
    { value: 'all', label: 'Все' },
    { value: 'active', label: 'Активные' },
    { value: 'completed', label: 'Выполненные' },
];

function Home() {
    const { visibleTasks } = useTasks();
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');

    // фильтрация в реальном времени: список пересчитывается при каждом вводе
    const query = search.trim().toLowerCase();
    const filteredTasks = visibleTasks.filter(task => {
        const matchesFilter =
            filter === 'all' ||
            (filter === 'active' && !task.completed) ||
            (filter === 'completed' && task.completed);
        const matchesSearch = task.title.toLowerCase().includes(query);
        return matchesFilter && matchesSearch;
    });

    const emptyText = query
        ? `По запросу «${search.trim()}» ничего не найдено`
        : "Задач пока нет — добавь первую!";

    return (
        <main className="container">
            <header className="page-head">
                <p className="page-kicker">Сегодня</p>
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
                        placeholder="Поиск по названию..."
                        value={search}
                        onChange={e => setSearch(e.target.value)} />
                    {search && (
                        <button type="button" className="search-clear"
                            onClick={() => setSearch('')} aria-label="Очистить поиск">
                            ✕
                        </button>
                    )}
                </label>

                <div className="filters">
                    {filters.map(item => (
                        <button
                            key={item.value}
                            className={filter === item.value ? 'chip active' : 'chip'}
                            onClick={() => setFilter(item.value)}>
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            <p className="result-count">
                Показано {filteredTasks.length} из {visibleTasks.length}
                {query && <> · поиск: <mark>{search.trim()}</mark></>}
            </p>

            <TaskList tasks={filteredTasks} emptyText={emptyText} />
        </main>
    )
}

export default Home;
