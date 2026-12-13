import TaskItem from './TaskItem';

function TaskList({ tasks, emptyText = "Задач пока нет" }) {
    if (tasks.length === 0) {
        return <p className="empty">{emptyText}</p>
    }
    return (
        <div className="task-list">
            {tasks.map(task => (
                <TaskItem key={task.id} task={task} />
            ))}
        </div>
    );
}

export default TaskList;
