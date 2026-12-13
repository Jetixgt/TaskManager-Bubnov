import { useState } from "react";
import { useTasks } from "../context/TaskContext";
import FavoriteButton from "./FavoriteButton";

// класс для стилей по каждому приоритету
const priorityClass = {
    "Низкий": "low",
    "Средний": "medium",
    "Высокий": "high",
};

function TaskItem({ task }) {
    const { deleteTask, toggleTask, updateTask, hideTask, unhideTask } = useTasks();
    const [isEditing, setIsEditing] = useState(false);
    const [newTitle, setNewTitle] = useState(task.title);
    const level = priorityClass[task.priority] ?? "medium";

    function startEdit() {
        setNewTitle(task.title);
        setIsEditing(true);
    }

    function handleSave(e) {
        e.preventDefault();
        const title = newTitle.trim();
        if (title === "") return;
        updateTask(task.id, title);
        setIsEditing(false);
    }

    if (isEditing) {
        return (
            <form
                className={`task-item task-${level} editing`}
                onSubmit={handleSave}
                onKeyDown={e => e.key === "Escape" && setIsEditing(false)}
            >
                <input
                    type="text"
                    aria-label="Текст задачи"
                    autoFocus
                    value={newTitle}
                    onChange={e => setNewTitle(e.target.value)}
                />
                <div className="task-actions">
                    <button type="submit">Сохранить</button>
                    <button type="button" className="ghost" onClick={() => setIsEditing(false)}>
                        Отменить
                    </button>
                </div>
            </form>
        );
    }

    // скрытая задача: показываем только возврат и удаление
    if (task.hidden) {
        return (
            <div className={`task-item task-${level} is-hidden`}>
                <div className="task-text">
                    <span className={task.completed ? "completed" : ""}>{task.title}</span>
                    <b className={`priority priority-${level}`}>{task.priority}</b>
                </div>
                <div className="task-actions">
                    <button className="restore" onClick={() => unhideTask(task.id)}>
                        Вернуть в список
                    </button>
                    <button className="danger" onClick={() => deleteTask(task.id)}>Удалить</button>
                </div>
            </div>
        );
    }

    return (
        <div className={`task-item task-${level}`}>
            <div className="task-text">
                <span className={task.completed ? "completed" : ""}>{task.title}</span>
                <b className={`priority priority-${level}`}>{task.priority}</b>
            </div>
            <div className="task-actions">
                <FavoriteButton taskId={task.id} />
                <button className="ghost" onClick={startEdit}>Изменить</button>
                <button onClick={() => toggleTask(task.id)}>
                    {task.completed ? "Вернуть" : "Готово"}
                </button>
                <button className="ghost" onClick={() => hideTask(task.id)} title="Убрать из общего списка">
                    Скрыть
                </button>
                <button className="danger" onClick={() => deleteTask(task.id)}>Удалить</button>
            </div>
        </div>
    );
}

export default TaskItem;
