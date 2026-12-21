"use client";

import { useQuickOpsStore } from "../store/store";


export default function AgentComponent() {
    const { agents, loadingAgents } = useQuickOpsStore();

    if (loadingAgents) {
        return <p className="text-gray-500">Loading agents...</p>;
    }

    return (
        <section className="mb-6">
            <h2 className="mb-3 text-xl font-semibold">Agents</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {agents.map((agent: any) => (
                    <div
                        key={agent.agent_id}
                        className="rounded-lg border bg-white p-4 shadow-sm"
                    >
                        <h3 className="text-lg font-semibold">
                            {agent.name}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Skills: {agent.skills.map((s: any) => s.skill).join(", ")}
                        </p>

                        <div className="mt-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span>Total capacity</span>
                                <span className="font-medium">
                                    {agent.capacity}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Used capacity</span>
                                <span className="font-medium">
                                    {agent.used_capacity}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Remaining capacity</span>
                                <span className="font-semibold text-green-600">
                                    {agent.remaining_capacity}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}

                {agents.length === 0 && (
                    <p className="text-gray-500">No agents found.</p>
                )}
            </div>
        </section>
    );
}