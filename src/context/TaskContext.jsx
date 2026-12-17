import { createContext, useContext, useState, useEffect } from "react";
import { normalizeTask } from "../utils/tasks";

const TaskContext = createContext();

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('tasks');
        // normalizeTask переносит сроки из прошлой версии (поле deadline)
        return saved ? JSON.parse(saved).map(normalizeTask) : [];
    })

    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    // dueDate — строка "ГГГГ-ММ-ДД" из поля даты или null, если срока нет
    function addTask(title, priority, dueDate = null) {
        const newTask = {
            id: Date.now(),
            title,
            priority,
            dueDate: dueDate || null,
            completed: false,
            completedAt: null,
            hidden: false
        };
        setTasks([...tasks, newTask]);
    }
    function deleteTask(id) {
        setTasks(tasks.filter(task => task.id !== id));
    }
    // удаляем все выполненные задачи из общего списка (скрытые не трогаем)
    function clearCompleted() {
        setTasks(tasks.filter(task => task.hidden || !task.completed));
    }
    // запоминаем, когда задачу выполнили, — для графика на странице статистики
    function toggleTask(id) {
        setTasks(tasks.map(task =>
            task.id === id
                ? {
                    ...task,
                    completed: !task.completed,
                    completedAt: task.completed ? null : Date.now()
                }
                : task
        ));
    }
    // changes: { title, priority, dueDate } — меняем только переданные поля
    function updateTask(id, changes) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, ...changes } : task
        ));
    }
    // скрытая задача пропадает из общего списка, но не удаляется
    function hideTask(id) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, hidden: true } : task
        ));
    }
    // возвращаем скрытую задачу обратно в общий список
    function unhideTask(id) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, hidden: false } : task
        ));
    }

    const visibleTasks = tasks.filter(task => !task.hidden);
    const hiddenTasks = tasks.filter(task => task.hidden);

    return (
        <TaskContext.Provider
            value={{
                tasks,
                visibleTasks,
                hiddenTasks,
                addTask,
                deleteTask,
                clearCompleted,
                toggleTask,
                updateTask,
                hideTask,
                unhideTask
            }}>
            {children}
        </TaskContext.Provider>
    );
}

// хук живёт рядом с провайдером — так принято для контекста
// eslint-disable-next-line react-refresh/only-export-components
export function useTasks() {
    return useContext(TaskContext);
}
