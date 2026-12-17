import { useState } from "react";
import { useTasks } from "../context/TaskContext";
import FavoriteButton from "./FavoriteButton";
import { PRIORITIES, dueInfo, priorityClass } from "../utils/tasks";

function TaskMeta({ task, level }) {
    const due = dueInfo(task);
    return (
        <div className="task-meta">
            <span className={`priority priority-${level}`}>{task.priority}</span>
            {due && <span className={`due due-${due.tone}`}>{due.label}</span>}
        </div>
    );
}

function TaskItem({ task }) {
    const { deleteTask, toggleTask, updateTask, hideTask, unhideTask } = useTasks();
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState(null);
    const level = priorityClass[task.priority] ?? "medium";
    const doneClass = task.completed ? " is-done" : "";

    function startEdit() {
        setDraft({ title: task.title, priority: task.priority, dueDate: task.dueDate ?? "" });
        setIsEditing(true);
    }

    function handleSave(e) {
        e.preventDefault();
        const title = draft.title.trim();
        if (title === "") return;
        updateTask(task.id, { ...draft, title, dueDate: draft.dueDate || null });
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
                    className="edit-title"
                    type="text"
                    aria-label="Текст задачи"
                    autoFocus
                    value={draft.title}
                    onChange={e => setDraft({ ...draft, title: e.target.value })}
                />
                <div className="edit-row">
                    <label className="field">
                        <span>Приоритет</span>
                        <select
                            value={draft.priority}
                            onChange={e => setDraft({ ...draft, priority: e.target.value })}
                        >
                            {PRIORITIES.map(item => (
                                <option key={item} value={item}>{item}</option>
                            ))}
                        </select>
                    </label>
                    <label className="field">
                        <span>Срок</span>
                        <input
                            type="date"
                            value={draft.dueDate}
                            onChange={e => setDraft({ ...draft, dueDate: e.target.value })}
                        />
                    </label>
                    <div className="task-actions">
                        <button type="submit" className="primary">Сохранить</button>
                        <button type="button" className="text" onClick={() => setIsEditing(false)}>
                            Отменить
                        </button>
                    </div>
                </div>
            </form>
        );
    }

    // скрытая задача: показываем только возврат и удаление
    if (task.hidden) {
        return (
            <div className={`task-item task-${level} is-hidden${doneClass}`}>
                <div className="task-body">
                    <span className="task-title">{task.title}</span>
                    <TaskMeta task={task} level={level} />
                </div>
                <div className="task-actions">
                    <button className="primary" onClick={() => unhideTask(task.id)}>
                        Вернуть в список
                    </button>
                    <button className="text danger" onClick={() => deleteTask(task.id)}>Удалить</button>
                </div>
            </div>
        );
    }

    return (
        <div className={`task-item task-${level}${doneClass}`}>
            <label className="task-check">
                <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    aria-label={task.completed
                        ? `Вернуть в работу: ${task.title}`
                        : `Отметить выполненной: ${task.title}`}
                />
                <span className="checkmark" aria-hidden="true" />
            </label>
            <div className="task-body">
                <span className="task-title">{task.title}</span>
                <TaskMeta task={task} level={level} />
            </div>
            <div className="task-actions">
                <FavoriteButton taskId={task.id} />
                <button className="text" onClick={startEdit}>Изменить</button>
                <button className="text" onClick={() => hideTask(task.id)} title="Убрать из общего списка">
                    Скрыть
                </button>
                <button className="text danger" onClick={() => deleteTask(task.id)}>Удалить</button>
            </div>
        </div>
    );
}

export default TaskItem;
