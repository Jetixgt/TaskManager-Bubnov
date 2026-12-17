import { NavLink } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import { useFavorites } from "../context/FavoritesContext";
import { daysUntil } from "../utils/tasks";

function Navbar() {
    const { visibleTasks, hiddenTasks } = useTasks();
    const { isFavorite } = useFavorites();
    const favoritesCount = visibleTasks.filter(task => isFavorite(task.id)).length;
    const overdueCount = visibleTasks.filter(task =>
        !task.completed && daysUntil(task.dueDate) < 0).length;

    return (
        <nav className="navbar">
            <NavLink to="/" className="brand" aria-label="Дедлайн — на главную">
                <span className="brand-mark" aria-hidden="true" />
                Дедлайн
            </NavLink>
            <div className="nav-links">
                <NavLink to="/" end>
                    Задачи
                    {overdueCount > 0 && (
                        <span className="nav-count is-alert" title="Просрочено"
                            aria-label={`просрочено: ${overdueCount}`}>
                            {overdueCount}
                        </span>
                    )}
                </NavLink>
                <NavLink to="/favorites">
                    Избранное <span className="nav-count">{favoritesCount}</span>
                </NavLink>
                <NavLink to="/hidden">
                    Скрытые <span className="nav-count">{hiddenTasks.length}</span>
                </NavLink>
                <NavLink to="/stats">Статистика</NavLink>
                <NavLink to="/reaction">Игра</NavLink>
            </div>
        </nav>
    );
}

export default Navbar;
