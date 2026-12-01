"use client"

import { useEffect, useState } from "react";
import { API_URL, asArray, authHeaders, errorDetail, errorMessage, getToken } from "../lib/api";
import { getTodayIso } from "../lib/format";
import {AddGoalForm, type NewGoal} from "./goals/AddGoalForm";
import { isOverdue, visibleGoals, type Goal, type GoalFilter } from "./goals/types";
import { LoginRequired } from "./ui/LoginRequired";
import { StatCard } from "./ui/StatCard";
import { GoalList } from "./goals/GoalList";

const GoalPage = () => {
    const [goals, setGoals] = useState<Goal[]>([]);
    const [loading, setLoading] = useState(true);
    const [authRequired, setAuthRequired] = useState(false);
    const [filter, setFilter] = useState<GoalFilter>("active");
    const [goalError, setGoalError] = useState("");

    useEffect(() => {
        const loagdGoals = async () => {
            try {
                const token = getToken();
                if (!token) {
                    setAuthRequired(true);
                    return;
                }

                const response = await fetch(`${API_URL}/goals`, {headers: authHeaders(token)})
                if(!response.ok) {
                    setAuthRequired(true);
                    return;
                }
                setGoals(asArray<Goal>(await response.json()));
            }
            catch (error) {
                console.error("Error fetching goals:", error);
                setAuthRequired(true);
            }
            finally {
                setLoading(false);
            }
        };
        loagdGoals();
    }, []);

    const sendGoalRequest = async (path: string, init: RequestInit, failureMessage: string) => {
        const token = getToken();
        if (!token) {
            setAuthRequired(true);
            return null;
        }

        setGoalError("");
        try {
            const response = await fetch(`${API_URL}${path}`, {...init, headers: authHeaders(token, true)});
            if (response.status === 401) {
                setAuthRequired(true);
                return null;
            }
            if (!response.ok) { 
                const body = await response.json().catch(() => null);
                throw new Error(errorDetail(body, failureMessage));
            }  
            return response;
        }
        catch (error) {
            setGoalError(errorMessage(error, failureMessage));
            return null;
        }
    };

    const HandleCreateGoal = async (newGoal: NewGoal) => {
        const response = await sendGoalRequest("/goals", {
            method: "POST",
            body: JSON.stringify({
                title: newGoal.title,
                description: newGoal.description || null,
                target_date: newGoal.target_date || null,
                status: newGoal.status,
            }),
        },
        "Failed to create goal."
        );
        if (!response) {
            return false;
        }
        const created: Goal = await response.json();
        setGoals((current) => [...current, created]);
        return true;
    }
    if (loading) {
        return <div className="p-6 text-white">Loading Goals...</div>;
    }

    if(authRequired) {
        return <LoginRequired what="your goals" />;
    }

    const activeCount = goals.filter((g) => g.status === "active").length;
    const completedCount = goals.length - activeCount;
    const today = getTodayIso();

    const handleToggleGoal = async (goal: Goal) => {
        const response = await sendGoalRequest(
            `/goals/${goal.id}`,
            {method: "PATCH", body:JSON.stringify({ status: goal.status === "completed" ? "active" : "completed"})},
            "Unable to update the goal.",
        );
        if (response) {
            const updated: Goal = await response.json();
            setGoals((current) => current.map((g) => (g.id) === updated.id ? updated: g))
        }
    };

    const handleDeleteGoal = async (goalId: number) => {
        const response = await sendGoalRequest(`/goals/${goalId}` , {method: "DELETE"}, "Unable to delete the goal");
        if (response) {
            setGoals((current) => current.filter((g) => g.id !== goalId));
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 p-6 text-white">
            <header className="mb-6">
                <h1 className="text-3xl font-bold">Goals</h1>
            </header>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <StatCard label="Active Goals" value={activeCount} />
                <StatCard label="Completed Goals" value={completedCount} />
            </section>

            <section className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-3">
                <AddGoalForm onCreate={HandleCreateGoal} error={goalError} onValidationError={setGoalError} />
                <GoalList
                    goals={visibleGoals(goals, filter)}
                    hasAnyGoals={goals.length > 0}
                    filter={filter}
                    onFilterChange={setFilter}
                    onToggle={handleToggleGoal}
                    onDelete={handleDeleteGoal}
                    today={today}
                />
            </section>
        </div>
    );
};

export default GoalPage;