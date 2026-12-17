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
                <h1>Избранные задачи</h1>
                <p className="page-note">
                    Отмечай важные задачи звёздочкой на главной, и они соберутся здесь.
                </p>
            </header>
            <TaskList
                tasks={favoriteTasks}
                emptyText="В избранном пока пусто. Нажми ☆ у задачи на главной, чтобы добавить её сюда."
            />
        </main>
    );
}

export default Favorites;
