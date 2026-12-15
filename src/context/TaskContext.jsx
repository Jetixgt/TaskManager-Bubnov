import { createContext, useContext, useState, useEffect } from "react";

const TaskContext = createContext();

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState(() => {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    })

    useEffect(() => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    // deadline — срок в формате "ГГГГ-ММ-ДД" или пустая строка
    function addTask(title, priority, deadline = "") {
        const newTask = {
            id: Date.now(),
            title,
            priority,
            deadline,
            completed: false,
            hidden: false
        };
        setTasks([...tasks, newTask]);
    }
    function updateDeadline(id, deadline) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, deadline } : task
        ));
    }
    // удаляем все выполненные задачи из общего списка
    function clearCompleted() {
        setTasks(tasks.filter(task => task.hidden || !task.completed));
    }
    function deleteTask(id) {
        setTasks(tasks.filter(task => task.id !== id));
    }
    function toggleTask(id) {
        setTasks(tasks.map(task =>
            task.id === id
                ? { ...task, completed: !task.completed }
                : task
        ));
    }
    function updateTask(id, newTitle) {
        setTasks(tasks.map(task =>
            task.id === id ? { ...task, title: newTitle } : task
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
                toggleTask,
                updateTask,
                updateDeadline,
                clearCompleted,
                hideTask,
                unhideTask
            }}>
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    return useContext(TaskContext);
}
