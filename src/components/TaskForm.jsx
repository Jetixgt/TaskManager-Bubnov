import { useState } from "react";
import { useTasks } from "../context/TaskContext";
import { todayKey } from "../utils/dates";

function TaskForm() {
    const { addTask } = useTasks();
    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState("Средний");
    const [deadline, setDeadline] = useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (title.trim() === "") return;
        addTask(title.trim(), priority, deadline);
        setTitle("");
        setPriority("Средний");
        setDeadline("");
    }

    return (
        <form onSubmit={handleSubmit} className="task-form">
            <input
                className="task-form-title"
                type="text"
                aria-label="Название задачи"
                placeholder="Что нужно сделать?"
                value={title}
                onChange={e => setTitle(e.target.value)} />
            <label className="task-form-field">
                <span>Срок</span>
                <input
                    type="date"
                    min={todayKey()}
                    value={deadline}
                    onChange={e => setDeadline(e.target.value)} />
            </label>
            <label className="task-form-field">
                <span>Приоритет</span>
                <select value={priority} onChange={e => setPriority(e.target.value)}>
                    <option value="Низкий">Низкий</option>
                    <option value="Средний">Средний</option>
                    <option value="Высокий">Высокий</option>
                </select>
            </label>
            <button type="submit" disabled={title.trim() === ""}>Добавить</button>
        </form>
    );
}

export default TaskForm;
