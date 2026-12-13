import { useFavorites } from "../context/FavoritesContext";

function FavoriteButton({ taskId }) {
    const { isFavorite, toggleFavorite } = useFavorites();
    const active = isFavorite(taskId);

    return (
        <button
            className={active ? "favorite active" : "favorite"}
            onClick={() => toggleFavorite(taskId)}
            title={active ? "Убрать из избранного" : "В избранное"}
        >
            {active ? "★" : "☆"}
        </button>
    );
}

export default FavoriteButton;
