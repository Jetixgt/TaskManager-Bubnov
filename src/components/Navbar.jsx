import { NavLink } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import { useFavorites } from "../context/FavoritesContext";

function Navbar() {
    const { visibleTasks, hiddenTasks } = useTasks();
    const { isFavorite } = useFavorites();
    const favoritesCount = visibleTasks.filter(task => isFavorite(task.id)).length;

    return (
        <nav className="navbar">
            <NavLink to="/" className="brand">
                <span className="brand-mark" aria-hidden="true" />
                TaskBoard
            </NavLink>
            <div className="nav-links">
                <NavLink to="/" end>Главная</NavLink>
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
