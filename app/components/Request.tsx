"use client";

import { useState } from "react";
import { useQuickOpsStore } from "../store/store";

export default function RequestComponent() {
    const { requests, loadingRequests } = useQuickOpsStore();

    const [priorityFilter, setPriorityFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const filteredRequests = requests.filter((request: any) => {
        const matchesPriority =
            priorityFilter === "ALL" ||
            Number(request.priority) === Number(priorityFilter);

        const matchesStatus =
            statusFilter === "ALL" ||
            request.status === statusFilter;

        return matchesPriority && matchesStatus;
    });

    const getPriorityLabel = (priority: string) => {
        switch (Number(priority)) {
            case 1:
                return "High";
            case 2:
                return "Medium";
            case 3:
                return "Low";
            default:
                return "Unknown";
        }
    };

    const getPriorityClass = (priority: string) => {
        switch (Number(priority)) {
            case 1:
                return "bg-red-100 text-red-700";
            case 2:
                return "bg-yellow-100 text-yellow-700";
            case 3:
                return "bg-green-100 text-green-700";
            default:
                return "bg-gray-100 text-gray-700";
        }
    };

    if (loadingRequests) {
        return <p className="text-gray-500">Loading requests...</p>;
    }

    return (
        <section className="mb-8">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h2 className="text-xl font-semibold">Request Queue</h2>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                        className="rounded-md border px-3 py-2 text-sm"
                    >
                        <option value="ALL">All Priorities</option>
                        <option value="1">High</option>
                        <option value="2">Medium</option>
                        <option value="3">Low</option>
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-md border px-3 py-2 text-sm"
                    >
                        <option value="ALL">All Assignments</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="UNASSIGNED">Unassigned</option>
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto rounded-lg border bg-white">
                <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-gray-100 text-gray-600">
                        <tr>
                            <th className="px-4 py-3">Request</th>
                            <th className="px-4 py-3">Priority</th>
                            <th className="px-4 py-3">Skill</th>
                            <th className="px-4 py-3">Effort</th>
                            <th className="px-4 py-3">Assigned Agent</th>
                            <th className="px-4 py-3">Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {filteredRequests.map((request: any) => (
                            <tr
                                key={request.request_id}
                                className="border-t hover:bg-gray-50"
                            >
                                <td className="px-4 py-3">
                                    <p className="font-medium">
                                        {request.title}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        ID: #{request.request_id}
                                    </p>
                                </td>

                                <td className="px-4 py-3">
                                    <span
                                        className={`rounded-full px-2 py-1 text-xs font-medium ${getPriorityClass(request.priority)}`}
                                    >
                                        {getPriorityLabel(request.priority)}
                                    </span>
                                </td>

                                <td className="px-4 py-3 capitalize">
                                    {request.skill.skill}
                                </td>

                                <td className="px-4 py-3">
                                    {request.effort_points}
                                </td>

                                <td className="px-4 py-3">
                                    {request.agent?.name || "-"}
                                </td>

                                <td className="px-4 py-3">
                                    {request.status === "ASSIGNED" ? (
                                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-700">
                                            Assigned
                                        </span>
                                    ) : (
                                        <div>
                                            <span className="rounded-full bg-red-100 px-2 py-1 text-xs text-red-700">
                                                Unassigned
                                            </span>

                                            {request.reason && (
                                                <p className="mt-1 text-xs text-gray-500">
                                                    {request.reason}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}

                        {filteredRequests.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-4 py-8 text-center text-gray-500"
                                >
                                    No requests found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}