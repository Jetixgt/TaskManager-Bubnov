import { useTasks } from "../context/TaskContext";
import { daysUntil } from "../utils/dates";

function Stats() {
    const { tasks, visibleTasks, hiddenTasks } = useTasks();
    const completed = tasks.filter(task => task.completed).length;
    const active = tasks.length - completed;
    const overdue = visibleTasks.filter(task => !task.completed && daysUntil(task.deadline) < 0).length;
    const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

    const cards = [
        { value: tasks.length, label: "Всего задач" },
        { value: active, label: "В работе" },
        { value: completed, label: "Выполнено" },
        { value: overdue, label: "Просрочено", tone: overdue > 0 ? "alert" : "" },
        { value: hiddenTasks.length, label: "Скрыто" },
        { value: `${percent}%`, label: "Прогресс" },
    ];

    return (
        <main className="container">
            <header className="page-head">
                <h1>Статистика</h1>
                <p className="page-note">Сводка по всем задачам, включая скрытые.</p>
            </header>
            <div className="stats">
                {cards.map(card => (
                    <div key={card.label} className={card.tone ? `stat is-${card.tone}` : "stat"}>
                        <h2>{card.value}</h2>
                        <p>{card.label}</p>
                    </div>
                ))}
            </div>
        </main>
    )
}

export default Stats;
