import { isOverdue, GOAL_FILTERS, type GoalStatus, type Goal, type GoalFilter } from "./types";

const GOAL_STYLES: Record<GoalStatus, string> = {
    active: "bg-slate-700 text-slate-200",
    completed: "bg-red-500/20 text-red-300",
};

type GoalListProps = {
    goals: Goal[];
    hasAnyGoals: boolean;
    filter: GoalFilter;
    onFilterChange: (filter: GoalFilter) => void;
    onToggle: (goal: Goal) => void;
    onDelete: (goalId: number) => void;
    today: string;
};

export const GoalList = ({ goals, hasAnyGoals, filter, onFilterChange, onToggle, onDelete, today }: GoalListProps) => (
    <div className="rounded-xl bg-slate-800 p-5 xl:col-span-2">
        <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-semibold">Your Goals</h3>
            <div className="flex gap-2">
                {GOAL_FILTERS.map((option) => (
                    <button key={option} type="button" onClick={() => onFilterChange(option)} className={`rounded px-3 py-1 text-sm capitalize ${filter === option ? "bg-blue-500 text-white" : "bg-slate-700 text-slate-300 hover:bg-slate-600"}`}>{option}</button>
                ))}
            </div>
        </div>
        {goals.length === 0 ? (
            <p className="text-sm text-slate-400">{hasAnyGoals ? "Nothing here" : "No goals yet. Add one to get started"}</p>
        ) : (
            <ul className="space-y-3">
                {goals.map((goal) => (
                    <GoalItem key={goal.id} goal={goal} overdue={isOverdue(goal, today)} onToggle={onToggle} onDelete={onDelete} />
                ))}
            </ul>
        )}
    </div>
);

type GoalItemProps = {
    goal: Goal;
    overdue: boolean;
    onToggle: (goal: Goal) => void;
    onDelete: (goalId: number) => void;
};

const GoalItem = ({ goal, overdue, onToggle, onDelete} : GoalItemProps) => (
    <li className="flex items-start gap-3 border-b border-slate-700 pb-3">
        <input type="checkbox" checked={goal.status == "completed"}
        onChange={() => onToggle(goal)}
        aria-label={`Mark ${goal.title} as ${goal.status === "completed" ? "not done" : "done"}`}
        className="mt-1 h-4 w-4 accent-emerald-500"/>
        <div className="min-w-0 flex-1">
            <p className={`font-medium ${goal.status === "completed" ? "text-slate-500 line-through" : ""}`}>{goal.title}</p>
            {goal.description && <p className="text-sm text-slate-400">{goal.description}</p>}
            <div className="mt-1 flex items-center gap-2 text-xs">
                <span className={`rounded px-2 py-0.5 capitalize ${GOAL_STYLES[goal.status]}`}>{goal.status}</span>
                {goal.target_date && (
                    <span className={overdue ? "text-red-400" : "text-slate-400"}>
                        {overdue ? "Overdue" : "Due: "}
                        {goal.target_date}
                    </span>
                )}
            </div>
        </div>
        <button type="button" onClick={() => onDelete(goal.id)} className="text-sm text-slate-400 hover:text-red-400">
            Delete
        </button>
    </li>
);