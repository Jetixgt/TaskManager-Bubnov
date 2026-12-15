import { nextDays, plural } from "../utils/dates";

// Полоса из 7 ближайших дней: сколько активных задач на каждый день.
// Клик по дню оставляет в списке только задачи с этим сроком.
function WeekStrip({ tasks, selectedDay, onSelect }) {
    const days = nextDays(7);
    const overdue = tasks.filter(task => !task.completed && task.deadline && task.deadline < days[0].key).length;

    return (
        <div className="week-strip" role="group" aria-label="Задачи по дням">
            {days.map((day, index) => {
                const count = tasks.filter(task => !task.completed && task.deadline === day.key).length;
                const active = selectedDay === day.key;
                return (
                    <button
                        key={day.key}
                        type="button"
                        className={`week-day${index === 0 ? " is-today" : ""}${active ? " is-selected" : ""}`}
                        aria-pressed={active}
                        onClick={() => onSelect(active ? null : day.key)}
                    >
                        <span className="week-day-name">{index === 0 ? "сегодня" : day.weekday}</span>
                        <span className="week-day-num">{day.day}</span>
                        <span className="week-day-count">
                            {count > 0 ? `${count} ${plural(count, "задача", "задачи", "задач")}` : "свободно"}
                        </span>
                        {index === 0 && overdue > 0 && (
                            <span className="week-day-overdue">+{overdue} просрочено</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export default WeekStrip;
