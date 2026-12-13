import { useState } from "react";
import { useTasks } from "../context/TaskContext";

function TaskForm(
    // { addTask } 
) {
    const { addTask } = useTasks();
    const [title, setTitle] = useState('');
    const [priority, setPriority] = useState('Средний');
    function handleSubmit(e) {
        e.preventDefault();
        if (title.trim() === '') return;
        addTask(title, priority);
        setTitle('');
        setPriority('Средний')
    }

    return (
        <form onSubmit={handleSubmit} className="task-form">
            <input
                type="text"
                placeholder="Какая новая задача?"
                value={title}
                onChange={e => setTitle(e.target.value)} />
            <select value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="Низкий">Низкий</option>
                <option value="Средний">Средний</option>
                <option value="Высокий">Высокий</option>
            </select>
            <button type="submit">Добавить</button>
        </form>
    )
}

export default TaskForm;
