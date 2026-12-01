"use client";

import {useState, type FormEvent} from "react";
import type {GoalStatus} from "./types";

export type NewGoal = {
    title: string;
    description: string;
    target_date: string;
    status: GoalStatus;
};

const emptyForm: NewGoal = {
    title: "",
    description: "",
    target_date: "",
    status: "active",
};

type AddGoalFormProps = {
    onCreate: (goal: NewGoal) => Promise<boolean>;
    error: string;
    onValidationError: (message: string) => void;
};

export const AddGoalForm = ({ onCreate, error, onValidationError }: AddGoalFormProps) => {
    const [formData, setFormData] = useState(emptyForm);
    const [isSaving, setIsSaving] = useState(false);

    const updateField = <K extends keyof NewGoal>(field: K, value: NewGoal[K]) => setFormData({... formData, [field]: value});

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!formData.title.trim()) {
            onValidationError("Give your goal a title.");
            return;
        }

        setIsSaving(true);
        try {
            if (await onCreate(formData)) {
                setFormData(emptyForm);
            }
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="rounded-xl bg-slate-800 p-5">
            <h3 className="mb-4 text-xl font-semibold">Add Goal</h3>
            <div className="space-y-3">
                <input
                type="text"
                value={formData.title}
                onChange={(event) => updateField("title", event.target.value)}
                placeholder = "what's your goal?"
                aria-label="Goal title"
                className="w-full rounded bg-slate-700 px-3 py-2 text-white placeholder:text-slate-400"
                />
                <div className="flex gap-3 font-semibold">
                    <div className="min-w-0 flex-1">Target Date</div>
                    <div className="min-w-0 justify-between">Status</div>
                </div>
                <div className="flex gap-3">
                    <input
                        type="date"
                        value={formData.target_date}
                        onChange={(event) => updateField("target_date", event.target.value)}
                        aria-label="Target Date"
                        className="min-w-0 flex-1 rounded bg-slate-700 px-3 py-2 text-white"
                    />
                    <select className="rounded bg-slate-700 px-3 py-2 text-white" value = {formData.status} onChange= {(event) => updateField("status", event.target.value as GoalStatus)} aria-label="Goal status">
                        <option value="active">Active</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
                <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full rounded bg-blue-500 px-4 py-2 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : "Add Goal"}
                </button>
            </div>
            {error && <p className="mt-3 text-sm text-red-400" role="alert">{error}</p>}
        </form>
    )
}