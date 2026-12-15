import { useState } from "react";
import { useTasks } from "../context/TaskContext";
import { dueLabel, shortDate } from "../utils/dates";
import FavoriteButton from "./FavoriteButton";

// класс для стилей по каждому приоритету
const priorityClass = {
    "Низкий": "low",
    "Средний": "medium",
    "Высокий": "high",
};

function DueChip({ task }) {
    if (!task.deadline) return null;
    const due = dueLabel(task.deadline);
    const tone = task.completed ? "done" : due.tone;
    return (
        <span className={`due due-${tone}`} title={`Срок: ${shortDate(task.deadline)}`}>
            {shortDate(task.deadline)}
            {!task.completed && <em>{due.text}</em>}
        </span>
    );
}

function TaskItem({ task }) {
    const { deleteTask, toggleTask, updateTask, updateDeadline, hideTask, unhideTask } = useTasks();
    const [isEditing, setIsEditing] = useState(false);
    const [newTitle, setNewTitle] = useState(task.title);
    const [newDeadline, setNewDeadline] = useState(task.deadline ?? "");
    const level = priorityClass[task.priority] ?? "medium";

    function startEdit() {
        setNewTitle(task.title);
        setNewDeadline(task.deadline ?? "");
        setIsEditing(true);
    }

    function handleSave(e) {
        e.preventDefault();
        const title = newTitle.trim();
        if (title === "") return;
        updateTask(task.id, title);
        updateDeadline(task.id, newDeadline);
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
                <input
                    type="date"
                    aria-label="Срок"
                    value={newDeadline}
                    onChange={e => setNewDeadline(e.target.value)}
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
                    <span className={task.completed ? "title completed" : "title"}>{task.title}</span>
                    <div className="task-meta">
                        <b className={`priority priority-${level}`}>{task.priority}</b>
                        <DueChip task={task} />
                    </div>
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

    const overdue = !task.completed && dueLabel(task.deadline)?.tone === "overdue";

    return (
        <div className={`task-item task-${level}${task.completed ? " is-done" : ""}${overdue ? " is-overdue" : ""}`}>
            <button
                className={task.completed ? "check checked" : "check"}
                onClick={() => toggleTask(task.id)}
                aria-label={task.completed ? "Вернуть в работу" : "Отметить выполненной"}
                title={task.completed ? "Вернуть в работу" : "Готово"}
            >
                {task.completed ? "✓" : ""}
            </button>
            <div className="task-text">
                <span className={task.completed ? "title completed" : "title"}>{task.title}</span>
                <div className="task-meta">
                    <b className={`priority priority-${level}`}>{task.priority}</b>
                    <DueChip task={task} />
                </div>
            </div>
            <div className="task-actions">
                <FavoriteButton taskId={task.id} />
                <button className="ghost" onClick={startEdit}>Изменить</button>
                <button className="ghost" onClick={() => hideTask(task.id)} title="Убрать из общего списка">
                    Скрыть
                </button>
                <button className="danger" onClick={() => deleteTask(task.id)}>Удалить</button>
            </div>
        </div>
    );
}

export default TaskItem;
