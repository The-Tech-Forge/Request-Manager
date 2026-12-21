"use client";

import { FormEvent, useEffect, useState } from "react";
import { useQuickOpsStore } from "../store/store";

export default function CreateRequestComponent() {
    const {
        skills,
        fetchSkills,
        createRequest,
        loadingSkills,
        creatingRequest
    } = useQuickOpsStore();

    const [title, setTitle] = useState("");
    const [priority, setPriority] = useState("1");
    const [skillId, setSkillId] = useState("");
    const [effortPoints, setEffortPoints] = useState("1");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        fetchSkills().catch((error: any) => {
            setError(error.message || "Failed to load skills");
        });
    }, [fetchSkills]);

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        if (title.trim().length < 3 || title.trim().length > 120) {
            setError("Title must be between 3 and 120 characters.");
            return;
        }

        if (!skillId) {
            setError("Please select a skill.");
            return;
        }

        try {
            await createRequest({
                title: title.trim(),
                priority: Number(priority),
                skill_id: Number(skillId),
                effort_points: Number(effortPoints)
            });

            setSuccess("Request created successfully.");

            // Reset form
            setTitle("");
            setPriority("1");
            setSkillId("");
            setEffortPoints("1");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to create request"
            );
        }
    };

    return (
        <section className="mb-8 rounded-lg border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">Create Request</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Request Title
                    </label>

                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter request title"
                        minLength={3}
                        maxLength={120}
                        required
                        className="w-full rounded-md border px-3 py-2 outline-none focus:border-blue-500"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        3–120 characters
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Priority
                        </label>

                        <select
                            value={priority}
                            onChange={(e) => setPriority(e.target.value)}
                            className="w-full rounded-md border px-3 py-2"
                        >
                            <option value="1">High</option>
                            <option value="2">Medium</option>
                            <option value="3">Low</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Skill
                        </label>

                        <select
                            value={skillId}
                            onChange={(e) => setSkillId(e.target.value)}
                            required
                            disabled={loadingSkills}
                            className="w-full rounded-md border px-3 py-2"
                        >
                            <option value="">
                                {loadingSkills ? "Loading..." : "Select skill"}
                            </option>

                            {skills.map((skill: any) => (
                                <option
                                    key={skill.skill_id}
                                    value={skill.skill_id}
                                >
                                    {skill.skill.toUpperCase()}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Effort Points
                        </label>

                        <select
                            value={effortPoints}
                            onChange={(e) => setEffortPoints(e.target.value)}
                            className="w-full rounded-md border px-3 py-2"
                        >
                            {[1, 2, 3, 4, 5].map((point) => (
                                <option key={point} value={point}>
                                    {point}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {error && (
                    <p className="whitespace-pre-line rounded-md bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="rounded-md bg-green-50 p-3 text-sm text-green-700">
                        {success}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={creatingRequest || loadingSkills}
                    className="rounded-md bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {creatingRequest ? "Creating..." : "Create Request"}
                </button>
            </form>
        </section>
    );
}