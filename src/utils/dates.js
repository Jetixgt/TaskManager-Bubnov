// Работа со сроками задач. Срок хранится строкой "ГГГГ-ММ-ДД" (как у <input type="date">).

const DAY = 24 * 60 * 60 * 1000;

export function toKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

export function todayKey() {
    return toKey(new Date());
}

function fromKey(key) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
}

// сколько дней осталось до срока: 0 — сегодня, отрицательное — просрочено
export function daysUntil(deadline) {
    if (!deadline) return null;
    const today = fromKey(todayKey());
    return Math.round((fromKey(deadline) - today) / DAY);
}

export function plural(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs > 10 && abs < 20) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
}

export function shortDate(deadline) {
    return fromKey(deadline).toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
}

// подпись срока для карточки задачи
export function dueLabel(deadline) {
    const days = daysUntil(deadline);
    if (days === null) return null;
    if (days < 0) {
        const n = -days;
        return { text: `просрочено на ${n} ${plural(n, "день", "дня", "дней")}`, tone: "overdue" };
    }
    if (days === 0) return { text: "сегодня", tone: "today" };
    if (days === 1) return { text: "завтра", tone: "soon" };
    return { text: `через ${days} ${plural(days, "день", "дня", "дней")}`, tone: days <= 7 ? "soon" : "later" };
}

// группы для списка, отсортированного по сроку
export const GROUPS = [
    { id: "overdue", title: "Просрочено" },
    { id: "today", title: "Сегодня" },
    { id: "tomorrow", title: "Завтра" },
    { id: "week", title: "На этой неделе" },
    { id: "later", title: "Позже" },
    { id: "none", title: "Без срока" },
    { id: "done", title: "Выполнено" },
];

export function groupOf(task) {
    if (task.completed) return "done";
    const days = daysUntil(task.deadline);
    if (days === null) return "none";
    if (days < 0) return "overdue";
    if (days === 0) return "today";
    if (days === 1) return "tomorrow";
    if (days <= 7) return "week";
    return "later";
}

// 7 дней начиная с сегодняшнего — для полосы недели
export function nextDays(count = 7) {
    const start = fromKey(todayKey());
    return Array.from({ length: count }, (_, i) => {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        return {
            key: toKey(date),
            weekday: date.toLocaleDateString("ru-RU", { weekday: "short" }),
            day: date.getDate(),
        };
    });
}
