import { useTasks } from "../context/TaskContext";

function Stats() {
    const { tasks, hiddenTasks } = useTasks();
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;
    return (
        <main className="container">
            <header className="page-head">
                <p className="page-kicker">Итоги</p>
                <h1>Статистика</h1>
            </header>
            <div className="stats">
                <div>
                    <h2>{tasks.length}</h2>
                    <p>Всего задач</p>
                </div>
                <div>
                    <h2>{active}</h2>
                    <p>Активные</p>
                </div>
                <div>
                    <h2>{completed}</h2>
                    <p>Выполненные</p>
                </div>
                <div>
                    <h2>{hiddenTasks.length}</h2>
                    <p>Скрытые</p>
                </div>
            </div>
        </main>
    )
}

export default Stats;
