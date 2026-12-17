import { describe, expect, it } from "vitest";
import {
    TASK_GROUPS, dateInWords, daysUntil, dueInfo, getStats, groupOf, normalizeTask, plural,
    sortTasks, toDateKey, weekStrip,
} from "./tasks";

// «сегодня» в тестах фиксированное: четверг, 17 декабря 2026
const today = new Date(2026, 11, 17, 15, 30);

function task(overrides = {}) {
    return {
        id: 1,
        title: "Задача",
        priority: "Средний",
        completed: false,
        hidden: false,
        dueDate: null,
        completedAt: null,
        ...overrides,
    };
}

describe("toDateKey", () => {
    it("пишет дату в формате ГГГГ-ММ-ДД по местному времени", () => {
        expect(toDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    });
});

describe("dateInWords", () => {
    it("пишет дату словами, как в школьной тетради", () => {
        expect(dateInWords(today)).toBe("Семнадцатое декабря");
        expect(dateInWords(new Date(2026, 0, 1))).toBe("Первое января");
        expect(dateInWords(new Date(2026, 2, 3))).toBe("Третье марта");
        expect(dateInWords(new Date(2026, 4, 22))).toBe("Двадцать второе мая");
        expect(dateInWords(new Date(2026, 6, 30))).toBe("Тридцатое июля");
        expect(dateInWords(new Date(2026, 7, 31))).toBe("Тридцать первое августа");
    });
});

describe("plural", () => {
    it("подбирает форму слова под число", () => {
        const forms = ["день", "дня", "дней"];
        expect(plural(1, forms)).toBe("день");
        expect(plural(3, forms)).toBe("дня");
        expect(plural(5, forms)).toBe("дней");
        expect(plural(11, forms)).toBe("дней");
        expect(plural(21, forms)).toBe("день");
        expect(plural(112, forms)).toBe("дней");
    });
});

describe("daysUntil", () => {
    it("считает дни от сегодня до срока, не глядя на время суток", () => {
        expect(daysUntil("2026-12-17", today)).toBe(0);
        expect(daysUntil("2026-12-18", today)).toBe(1);
        expect(daysUntil("2026-12-14", today)).toBe(-3);
        expect(daysUntil("2027-01-01", today)).toBe(15);
    });

    it("возвращает null, если срока нет", () => {
        expect(daysUntil(null, today)).toBeNull();
        expect(daysUntil("", today)).toBeNull();
    });
});

describe("dueInfo", () => {
    it("без срока ничего не показывает", () => {
        expect(dueInfo(task(), today)).toBeNull();
    });

    it("помечает просроченные задачи", () => {
        expect(dueInfo(task({ dueDate: "2026-12-16" }), today))
            .toEqual({ label: "просрочено на 1 день", tone: "overdue" });
        expect(dueInfo(task({ dueDate: "2026-12-12" }), today))
            .toEqual({ label: "просрочено на 5 дней", tone: "overdue" });
    });

    it("называет ближайшие дни словами", () => {
        expect(dueInfo(task({ dueDate: "2026-12-17" }), today))
            .toEqual({ label: "сегодня", tone: "today" });
        expect(dueInfo(task({ dueDate: "2026-12-18" }), today))
            .toEqual({ label: "завтра", tone: "soon" });
        expect(dueInfo(task({ dueDate: "2026-12-20" }), today))
            .toEqual({ label: "через 3 дня", tone: "soon" });
    });

    it("для дальних сроков показывает дату", () => {
        expect(dueInfo(task({ dueDate: "2027-01-10" }), today))
            .toEqual({ label: "до 10 янв.", tone: "later" });
    });

    it("у выполненной задачи срок не горит, даже если прошёл", () => {
        expect(dueInfo(task({ dueDate: "2026-12-01", completed: true }), today))
            .toEqual({ label: "до 1 дек.", tone: "done" });
    });
});

describe("sortTasks", () => {
    const a = task({ id: 1, title: "a", priority: "Низкий", dueDate: "2026-12-30" });
    const b = task({ id: 2, title: "b", priority: "Высокий", dueDate: null });
    const c = task({ id: 3, title: "c", priority: "Средний", dueDate: "2026-12-18" });
    const d = task({ id: 4, title: "d", priority: "Высокий", dueDate: "2026-12-10" });
    const list = [a, b, c, d];

    it("по умолчанию сохраняет порядок добавления", () => {
        expect(sortTasks(list, "added").map(t => t.title)).toEqual(["a", "b", "c", "d"]);
    });

    it("по сроку: ближайшие сверху, задачи без срока в конце", () => {
        expect(sortTasks(list, "due").map(t => t.title)).toEqual(["d", "c", "a", "b"]);
    });

    it("по сроку: при одинаковом сроке выше более важная задача", () => {
        const low = task({ id: 5, title: "low", priority: "Низкий", dueDate: "2026-12-18" });
        const high = task({ id: 6, title: "high", priority: "Высокий", dueDate: "2026-12-18" });
        expect(sortTasks([low, high], "due").map(t => t.title)).toEqual(["high", "low"]);
    });

    it("по приоритету: высокий, средний, низкий, внутри — по сроку", () => {
        expect(sortTasks(list, "priority").map(t => t.title)).toEqual(["d", "b", "c", "a"]);
    });

    it("по названию: по алфавиту", () => {
        const list2 = [task({ title: "яблоко" }), task({ title: "Арбуз" }), task({ title: "ёлка" })];
        expect(sortTasks(list2, "title").map(t => t.title)).toEqual(["Арбуз", "ёлка", "яблоко"]);
    });

    it("сначала новые: по времени создания, свежие сверху", () => {
        expect(sortTasks(list, "new").map(t => t.title)).toEqual(["d", "c", "b", "a"]);
    });

    it("не меняет исходный массив", () => {
        sortTasks(list, "due");
        expect(list.map(t => t.title)).toEqual(["a", "b", "c", "d"]);
    });
});

describe("groupOf", () => {
    it("раскладывает задачи по группам срока", () => {
        expect(groupOf(task({ completed: true, dueDate: "2026-12-01" }), today)).toBe("done");
        expect(groupOf(task(), today)).toBe("none");
        expect(groupOf(task({ dueDate: "2026-12-16" }), today)).toBe("overdue");
        expect(groupOf(task({ dueDate: "2026-12-17" }), today)).toBe("today");
        expect(groupOf(task({ dueDate: "2026-12-18" }), today)).toBe("tomorrow");
        expect(groupOf(task({ dueDate: "2026-12-24" }), today)).toBe("week");
        expect(groupOf(task({ dueDate: "2026-12-25" }), today)).toBe("later");
    });

    it("у каждой группы есть заголовок, выполненные идут последними", () => {
        expect(TASK_GROUPS.map(group => group.id)).toEqual(
            ["overdue", "today", "tomorrow", "week", "later", "none", "done"]);
    });
});

describe("weekStrip", () => {
    it("показывает 7 дней с сегодняшнего и считает активные задачи на каждый", () => {
        const strip = weekStrip([
            task({ id: 1, dueDate: "2026-12-17" }),
            task({ id: 2, dueDate: "2026-12-17" }),
            task({ id: 3, dueDate: "2026-12-17", completed: true }),
            task({ id: 4, dueDate: "2026-12-23" }),
            task({ id: 5, dueDate: "2026-12-24" }), // уже за пределами недели
            task({ id: 6, dueDate: "2026-12-15" }),
            task({ id: 7, dueDate: "2026-12-10", completed: true }),
        ], today);
        expect(strip.days.map(day => day.key)).toEqual([
            "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20",
            "2026-12-21", "2026-12-22", "2026-12-23",
        ]);
        expect(strip.days.map(day => day.count)).toEqual([2, 0, 0, 0, 0, 0, 1]);
        expect(strip.days[0]).toMatchObject({ day: 17, weekday: "чт" });
        expect(strip.overdue).toBe(1);
    });
});

describe("normalizeTask", () => {
    it("переносит срок из старого поля deadline", () => {
        const old = { id: 1, title: "x", priority: "Средний", completed: false, deadline: "2026-12-20" };
        expect(normalizeTask(old)).toEqual({
            id: 1, title: "x", priority: "Средний", completed: false,
            hidden: false, dueDate: "2026-12-20", completedAt: null,
        });
    });

    it("пустой deadline превращает в отсутствие срока", () => {
        expect(normalizeTask({ id: 1, title: "x", deadline: "" }).dueDate).toBeNull();
    });

    it("не трогает задачи в новом формате", () => {
        const fresh = task({ dueDate: "2026-12-20", completedAt: 5 });
        expect(normalizeTask(fresh)).toEqual(fresh);
    });
});

describe("getStats", () => {
    it("для пустого списка отдаёт нули и не ставит оценку", () => {
        const stats = getStats([], today);
        expect(stats.total).toBe(0);
        expect(stats.percent).toBe(0);
        expect(stats.grade).toBeNull();
        expect(stats.lastWeek).toHaveLength(7);
    });

    it("считает выполненные, активные, скрытые и процент", () => {
        const stats = getStats([
            task({ id: 1, completed: true }),
            task({ id: 2, completed: true, hidden: true }),
            task({ id: 3 }),
        ], today);
        expect(stats.total).toBe(3);
        expect(stats.completed).toBe(2);
        expect(stats.active).toBe(1);
        expect(stats.hidden).toBe(1);
        expect(stats.percent).toBe(67);
    });

    it("ставит оценку по доле выполненных задач", () => {
        const make = (done, all) => Array.from({ length: all }, (_, i) =>
            task({ id: i, completed: i < done }));
        expect(getStats(make(9, 10), today).grade).toBe(5);
        expect(getStats(make(7, 10), today).grade).toBe(4);
        expect(getStats(make(5, 10), today).grade).toBe(3);
        expect(getStats(make(1, 10), today).grade).toBe(2);
    });

    it("раскладывает активные задачи по срокам", () => {
        const stats = getStats([
            task({ id: 1, dueDate: "2026-12-10" }),
            task({ id: 2, dueDate: "2026-12-17" }),
            task({ id: 3, dueDate: "2026-12-20" }),
            task({ id: 4, dueDate: "2027-02-01" }),
            task({ id: 5 }),
            task({ id: 6, dueDate: "2026-12-01", completed: true }),
        ], today);
        expect(stats.deadlines).toEqual({ overdue: 1, today: 1, week: 1, noDate: 1 });
    });

    it("считает задачи по приоритетам", () => {
        const stats = getStats([
            task({ id: 1, priority: "Высокий", completed: true }),
            task({ id: 2, priority: "Высокий" }),
            task({ id: 3, priority: "Низкий" }),
        ], today);
        expect(stats.byPriority).toEqual([
            { priority: "Высокий", total: 2, completed: 1 },
            { priority: "Средний", total: 0, completed: 0 },
            { priority: "Низкий", total: 1, completed: 0 },
        ]);
    });

    it("строит выполненное за последние 7 дней по дате выполнения", () => {
        const at = (day, hour = 12) => new Date(2026, 11, day, hour).getTime();
        const stats = getStats([
            task({ id: 1, completed: true, completedAt: at(17, 9) }),
            task({ id: 2, completed: true, completedAt: at(17, 22) }),
            task({ id: 3, completed: true, completedAt: at(11) }),
            task({ id: 4, completed: true, completedAt: at(10) }), // раньше недели
            task({ id: 5, completed: true }), // старая задача без даты
        ], today);
        expect(stats.lastWeek.map(day => day.key)).toEqual([
            "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14",
            "2026-12-15", "2026-12-16", "2026-12-17",
        ]);
        expect(stats.lastWeek.map(day => day.count)).toEqual([1, 0, 0, 0, 0, 0, 2]);
        expect(stats.lastWeek[6].label).toBe("чт");
        expect(stats.doneThisWeek).toBe(3);
    });
});
