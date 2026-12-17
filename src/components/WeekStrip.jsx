import { plural, weekStrip } from "../utils/tasks";

// Полоса из 7 ближайших дней: сколько активных задач на каждый день.
// Клик по дню оставляет в списке только задачи с этим сроком.
function WeekStrip({ tasks, selectedDay, onSelect }) {
    const { days, overdue } = weekStrip(tasks);

    return (
        <div className="strip" role="group" aria-label="Задачи по дням недели">
            {days.map((day, index) => {
                const active = selectedDay === day.key;
                return (
                    <button
                        key={day.key}
                        type="button"
                        className={`strip-day${index === 0 ? " is-today" : ""}${active ? " is-selected" : ""}`}
                        aria-pressed={active}
                        onClick={() => onSelect(active ? null : day.key)}
                    >
                        <span className="strip-name">{index === 0 ? "сегодня" : day.weekday}</span>
                        <span className="strip-num">{day.day}</span>
                        <span className="strip-count">
                            {day.count > 0
                                ? `${day.count} ${plural(day.count, ["задача", "задачи", "задач"])}`
                                : "свободно"}
                        </span>
                        {index === 0 && overdue > 0 && (
                            <span className="strip-overdue">+{overdue} просрочено</span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}

export default WeekStrip;
