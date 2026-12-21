"use client";

import { useEffect, useState } from "react";
import { useQuickOpsStore } from "./store/store";
import AgentComponent from "./components/Agents";
import CreateRequestComponent from "./components/CreateRequestForm";
import RequestComponent from "./components/Request";
import RunAssignmentButton from "./components/RunAssignmentButton";


export default function Home() {
  const { fetchAgents, fetchRequests } = useQuickOpsStore();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        await Promise.all([
          fetchAgents(),
          fetchRequests()
        ]);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [fetchAgents, fetchRequests]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-gray-500">Loading QuickOps...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            QuickOps
          </h1>
          <p className="mt-1 text-gray-500">
            Operational Request Queue
          </p>
        </header>

        {error && (
          <div className="mb-5 rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <AgentComponent />

        <CreateRequestComponent />

        <RunAssignmentButton />

        <RequestComponent />
      </div>
    </main>
  );
}