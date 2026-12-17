import { createContext, useContext, useState, useEffect } from "react";

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
    // храним только ID избранных задач
    const [favoriteIds, setFavoriteIds] = useState(() => {
        const saved = localStorage.getItem('favorites');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(favoriteIds));
    }, [favoriteIds]);

    function addFavorite(id) {
        if (favoriteIds.includes(id)) return;
        setFavoriteIds([...favoriteIds, id]);
    }
    function removeFavorite(id) {
        setFavoriteIds(favoriteIds.filter(favId => favId !== id));
    }
    function isFavorite(id) {
        return favoriteIds.includes(id);
    }
    function toggleFavorite(id) {
        if (isFavorite(id)) {
            removeFavorite(id);
        } else {
            addFavorite(id);
        }
    }

    return (
        <FavoritesContext.Provider
            value={{
                favoriteIds,
                addFavorite,
                removeFavorite,
                isFavorite,
                toggleFavorite
            }}>
            {children}
        </FavoritesContext.Provider>
    );
}

// хук живёт рядом с провайдером — так принято для контекста
// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
    return useContext(FavoritesContext);
}
