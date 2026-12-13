import TaskList from "../components/TaskList";
import { useTasks } from "../context/TaskContext";
import { useFavorites } from "../context/FavoritesContext";

function Favorites() {
    const { visibleTasks } = useTasks();
    const { isFavorite } = useFavorites();

    const favoriteTasks = visibleTasks.filter(task => isFavorite(task.id));

    return (
        <main className="container">
            <header className="page-head">
                <p className="page-kicker">Важное</p>
                <h1>Избранные задачи</h1>
                <p className="page-note">
                    Отмечай задачи звёздочкой ☆ на главной, и они появятся здесь.
                </p>
            </header>
            <TaskList
                tasks={favoriteTasks}
                emptyText="В избранном пока пусто."
            />
        </main>
    );
}

export default Favorites;
