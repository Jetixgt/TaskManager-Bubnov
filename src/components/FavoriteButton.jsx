import { useFavorites } from "../context/FavoritesContext";

function FavoriteButton({ taskId }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const active = isFavorite(taskId);
    const label = active ? "Убрать из избранного" : "Добавить в избранное";

    return (
        <button
            className={active ? "favorite active" : "favorite"}
            onClick={() => toggleFavorite(taskId)}
            title={label}
            aria-label={label}
            aria-pressed={active}
        >
            {active ? "★" : "☆"}
        </button>
    );
}

export default FavoriteButton;
