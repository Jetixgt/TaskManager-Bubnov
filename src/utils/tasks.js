// Чистые функции для сроков, сортировки и статистики задач.
// «Сегодня» передаётся параметром, чтобы логику можно было проверить тестами.

export const PRIORITIES = ["Высокий", "Средний", "Низкий"];

export const priorityClass = {
    "Низкий": "low",
    "Средний": "medium",
    "Высокий": "high",
};

const DAY = 24 * 60 * 60 * 1000;
const shortDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });
const shortWeekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });
const longDate = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long" });

function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// "2026-12-17" → Date в местном часовом поясе (new Date("2026-12-17") дал бы UTC)
function parseDateKey(key) {
    const [year, month, day] = key.split("-").map(Number);
    return new Date(year, month - 1, day);
}

export function toDateKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

const ordinals = [
    "первое", "второе", "третье", "четвёртое", "пятое", "шестое", "седьмое",
    "восьмое", "девятое", "десятое", "одиннадцатое", "двенадцатое", "тринадцатое",
    "четырнадцатое", "пятнадцатое", "шестнадцатое", "семнадцатое", "восемнадцатое",
    "девятнадцатое", "двадцатое",
];
const monthsGenitive = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря",
];

function dayInWords(day) {
    if (day <= 20) return ordinals[day - 1];
    if (day === 30) return "тридцатое";
    const tens = day < 30 ? "двадцать" : "тридцать";
    return `${tens} ${ordinals[(day % 10) - 1]}`;
}

// Дата словами, как её пишут в начале страницы школьной тетради: «Семнадцатое декабря»
export function dateInWords(date) {
    const text = `${dayInWords(date.getDate())} ${monthsGenitive[date.getMonth()]}`;
    return text[0].toUpperCase() + text.slice(1);
}

// plural(5, ["день", "дня", "дней"]) → "дней"
export function plural(n, [one, few, many]) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return one;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
    return many;
}

export function daysUntil(dueDate, today = new Date()) {
    if (!dueDate) return null;
    return Math.round((parseDateKey(dueDate) - startOfDay(today)) / DAY);
}

const dayForms = ["день", "дня", "дней"];

// Подпись срока для карточки задачи и её «тон» для цвета
export function dueInfo(task, today = new Date()) {
    const days = daysUntil(task.dueDate, today);
    if (days === null) return null;

    const dateLabel = `до ${shortDate.format(parseDateKey(task.dueDate))}`;
    if (task.completed) return { label: dateLabel, tone: "done" };
    if (days < 0) {
        const late = -days;
        return { label: `просрочено на ${late} ${plural(late, dayForms)}`, tone: "overdue" };
    }
    if (days === 0) return { label: "сегодня", tone: "today" };
    if (days === 1) return { label: "завтра", tone: "soon" };
    if (days < 7) return { label: `через ${days} ${plural(days, dayForms)}`, tone: "soon" };
    return { label: dateLabel, tone: "later" };
}

export const sortModes = [
    { value: "due", label: "По сроку" },
    { value: "priority", label: "По приоритету" },
    { value: "title", label: "По названию" },
    { value: "new", label: "Сначала новые" },
    { value: "added", label: "Как добавлены" },
];

// задачи без срока уходят в конец
function compareDue(a, b) {
    if (!a.dueDate && !b.dueDate) return 0;
    if (!a.dueDate) return 1;
    if (!b.dueDate) return -1;
    return a.dueDate.localeCompare(b.dueDate);
}

function comparePriority(a, b) {
    const rank = priority => {
        const index = PRIORITIES.indexOf(priority);
        return index === -1 ? PRIORITIES.length : index;
    };
    return rank(a.priority) - rank(b.priority);
}

const comparators = {
    due: (a, b) => compareDue(a, b) || comparePriority(a, b),
    priority: (a, b) => comparePriority(a, b) || compareDue(a, b),
    title: (a, b) => a.title.localeCompare(b.title, "ru"),
    // id — это время создания задачи
    new: (a, b) => b.id - a.id,
};

// Array.prototype.sort стабильная, поэтому при равенстве остаётся порядок добавления
export function sortTasks(tasks, mode) {
    const list = [...tasks];
    const compare = comparators[mode];
    return compare ? list.sort(compare) : list;
}

// Группы списка при сортировке по сроку; выполненные — в самом конце
export const TASK_GROUPS = [
    { id: "overdue", title: "Просрочено" },
    { id: "today", title: "Сегодня" },
    { id: "tomorrow", title: "Завтра" },
    { id: "week", title: "На этой неделе" },
    { id: "later", title: "Позже" },
    { id: "none", title: "Без срока" },
    { id: "done", title: "Выполнено" },
];

export function groupOf(task, today = new Date()) {
    if (task.completed) return "done";
    const days = daysUntil(task.dueDate, today);
    if (days === null) return "none";
    if (days < 0) return "overdue";
    if (days === 0) return "today";
    if (days === 1) return "tomorrow";
    if (days <= 7) return "week";
    return "later";
}

// Полоса недели: 7 дней с сегодняшнего и число активных задач на каждый день
export function weekStrip(tasks, today = new Date()) {
    const start = startOfDay(today);
    const active = tasks.filter(task => !task.completed && task.dueDate);
    const days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const key = toDateKey(date);
        return {
            key,
            day: date.getDate(),
            weekday: shortWeekday.format(date),
            count: active.filter(task => task.dueDate === key).length,
        };
    });
    const overdue = active.filter(task => task.dueDate < days[0].key).length;
    return { days, overdue };
}

export function formatShortDate(dateKey) {
    return shortDate.format(parseDateKey(dateKey));
}

// Задачи из прошлой версии хранили срок в поле deadline ("" — без срока)
export function normalizeTask(task) {
    if (!("deadline" in task) && "dueDate" in task && "completedAt" in task && "hidden" in task) {
        return task;
    }
    const { deadline, ...rest } = task;
    return {
        ...rest,
        hidden: rest.hidden ?? false,
        dueDate: rest.dueDate ?? (deadline || null),
        completedAt: rest.completedAt ?? null,
    };
}

export const gradeNames = {
    5: "отлично",
    4: "хорошо",
    3: "удовлетворительно",
    2: "неудовлетворительно",
};

// Школьная оценка за долю выполненных задач
function gradeFor(percent) {
    if (percent >= 85) return 5;
    if (percent >= 65) return 4;
    if (percent >= 40) return 3;
    return 2;
}

export function getStats(tasks, today = new Date()) {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const percent = total ? Math.round((completed / total) * 100) : 0;

    const deadlines = { overdue: 0, today: 0, week: 0, noDate: 0 };
    for (const task of tasks) {
        if (task.completed) continue;
        const days = daysUntil(task.dueDate, today);
        if (days === null) deadlines.noDate++;
        else if (days < 0) deadlines.overdue++;
        else if (days === 0) deadlines.today++;
        else if (days <= 7) deadlines.week++;
    }

    const byPriority = PRIORITIES.map(priority => {
        const group = tasks.filter(task => task.priority === priority);
        return {
            priority,
            total: group.length,
            completed: group.filter(task => task.completed).length,
        };
    });

    const start = startOfDay(today);
    const lastWeek = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() - 6 + i);
        return {
            key: toDateKey(date),
            label: shortWeekday.format(date),
            date: longDate.format(date),
            count: 0,
        };
    });
    for (const task of tasks) {
        if (!task.completed || !task.completedAt) continue;
        const key = toDateKey(new Date(task.completedAt));
        const day = lastWeek.find(item => item.key === key);
        if (day) day.count++;
    }

    return {
        total,
        completed,
        active: total - completed,
        hidden: tasks.filter(task => task.hidden).length,
        percent,
        grade: total ? gradeFor(percent) : null,
        deadlines,
        byPriority,
        lastWeek,
        doneThisWeek: lastWeek.reduce((sum, day) => sum + day.count, 0),
    };
}
