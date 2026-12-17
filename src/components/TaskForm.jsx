import { useState } from "react";
import { useTasks } from "../context/TaskContext";
import { PRIORITIES, toDateKey } from "../utils/tasks";

function TaskForm() {
    const { addTask } = useTasks();
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState('Средний');
    const [dueDate, setDueDate] = useState('');

    function handleSubmit(e) {
        e.preventDefault();
        if (title.trim() === '') return;
        addTask(title.trim(), priority, dueDate);
        setTitle('');
        setPriority('Средний');
        setDueDate('');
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
            <div className="task-form-row">
                <label className="field">
                    <span>Приоритет</span>
                    <select value={priority} onChange={e => setPriority(e.target.value)}>
                        {PRIORITIES.map(item => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </label>
                <label className="field">
                    <span>Срок</span>
                    <input
                        type="date"
                        min={toDateKey(new Date())}
                        value={dueDate}
                        onChange={e => setDueDate(e.target.value)} />
                </label>
                <button type="submit" className="primary" disabled={title.trim() === ''}>
                    Добавить задачу
                </button>
            </div>
        </form>
    )
}

export default TaskForm;
