"use client";

import { useState } from "react";
import { useQuickOpsStore } from "../store/store";

export default function RunAssignmentButton() {
    const {
        runAssignment,
        runningAssignment,
        assignmentResult
    } = useQuickOpsStore();

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleRunAssignment = async () => {
        setError("");
        setSuccess("");

        try {
            await runAssignment();
            setSuccess("Assignment completed successfully.");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to run assignment"
            );
        }
    };

    return (
        <section className="mb-8 rounded-lg border bg-white p-5 shadow-sm">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-semibold">
                        Run Assignment
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Automatically assign pending requests to eligible agents.
                    </p>
                </div>

                <button
                    onClick={handleRunAssignment}
                    disabled={runningAssignment}
                    className="rounded-md bg-green-600 px-5 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {runningAssignment ? "Assigning..." : "Run Assignment"}
                </button>
            </div>

            {error && (
                <p className="mt-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </p>
            )}

            {success && (
                <p className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-700">
                    {success}
                </p>
            )}

            {assignmentResult && (
                <div className="mt-5 border-t pt-4">
                    <h3 className="mb-3 font-semibold">
                        Assignment Result
                    </h3>

                    <div className="mb-4 grid grid-cols-2 gap-3">
                        <div className="rounded-md bg-green-50 p-3">
                            <p className="text-sm text-gray-600">
                                Assigned
                            </p>
                            <p className="text-2xl font-semibold text-green-700">
                                {assignmentResult.assignedCount}
                            </p>
                        </div>

                        <div className="rounded-md bg-red-50 p-3">
                            <p className="text-sm text-gray-600">
                                Unassigned
                            </p>
                            <p className="text-2xl font-semibold text-red-700">
                                {assignmentResult.unassignedCount}
                            </p>
                        </div>
                    </div>

                    {assignmentResult.unassignedRequests.length > 0 && (
                        <div>
                            <h4 className="mb-2 text-sm font-semibold">
                                Requests that could not be assigned
                            </h4>

                            <div className="space-y-2">
                                {assignmentResult.unassignedRequests.map(
                                    (request: any) => (
                                        <div
                                            key={request.request_id}
                                            className="rounded-md border p-3"
                                        >
                                            <p className="font-medium">
                                                {request.title}
                                            </p>

                                            <p className="mt-1 text-xs text-red-600">
                                                {request.reason}
                                            </p>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}