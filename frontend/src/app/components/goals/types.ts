export type GoalStatus = "active" | "completed";

export type Goal = {
    id: number;
    user_id: number;
    title: string;
    description?: string | null;
    target_date?: string | null;
    status: GoalStatus;
    progress: number;
}

export type GoalFilter = "active" | "completed";

export const GOAL_FILTERS: GoalFilter[] = ["active", "completed"];

const STATUS_RANK: Record<GoalStatus, number> = {active: 0, completed: 1};

export const isOverdue = (goal: Goal, today: string) => goal.status === "active" && !!goal.target_date && goal.target_date < today;

const matchesFilter = (goal: Goal, filter: GoalFilter) => 
    filter === "active" ? goal.status === "active" : filter === "completed" ? goal.status === "completed" : true;

const compareGoals = (a: Goal, b: Goal) =>
{
    if(a.status !== b.status){
        return STATUS_RANK[a.status] - STATUS_RANK[b.status];
    }
    if (a.target_date !== b.target_date){
        if (!a.target_date) return 1;
        if (!b.target_date) return -1;
        return a.target_date < b.target_date ? -1: 1;
    }
    return a.title.localeCompare(b.title);
}

export const visibleGoals = (goals: Goal[], filter: GoalFilter) => goals.filter((goal) => matchesFilter(goal, filter)).sort(compareGoals);