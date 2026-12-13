import TaskList from "../components/TaskList";
import { useTasks } from "../context/TaskContext";

function Hidden() {
    const { hiddenTasks } = useTasks();

    return (
        <main className="container">
            <header className="page-head">
                <p className="page-kicker">Архив</p>
                <h1>Скрытые задачи</h1>
                <p className="page-note">
                    Здесь лежат задачи, которые ты убрал из общего списка.
                    Нажми «Вернуть», чтобы задача снова появилась на главной.
                </p>
            </header>
            <TaskList
                tasks={hiddenTasks}
                emptyText="Скрытых задач нет — все задачи в общем списке."
            />
        </main>
    );
}

export default Hidden;
