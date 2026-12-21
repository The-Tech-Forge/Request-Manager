import { create } from "zustand";

import {
    Agent,
    Request,
    Skill,
    CreateRequestPayload,
    AssignmentResult
} from "@/app/types/type";

interface QuickOpsStore {
    agents: Agent[];
    requests: Request[];
    skills: Skill[];

    loadingAgents: boolean;
    loadingRequests: boolean;
    loadingSkills: boolean;
    creatingRequest: boolean;
    runningAssignment: boolean;

    assignmentResult: AssignmentResult | null;

    fetchAgents: () => Promise<void>;
    fetchRequests: () => Promise<void>;
    fetchSkills: () => Promise<void>;

    createRequest: (payload: CreateRequestPayload) => Promise<void>;
    runAssignment: () => Promise<void>;
}

export const useQuickOpsStore = create<QuickOpsStore>((set) => ({
    agents: [],
    requests: [],
    skills: [],

    loadingAgents: false,
    loadingRequests: false,
    loadingSkills: false,
    creatingRequest: false,
    runningAssignment: false,

    assignmentResult: null,

    fetchAgents: async () => {
        set({ loadingAgents: true });

        try {
            const response = await fetch("/api/agents");
            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Failed to fetch agents");
            }

            set({ agents: result.agents });
        } finally {
            set({ loadingAgents: false });
        }
    },

    fetchRequests: async () => {
        set({ loadingRequests: true });

        try {
            const response = await fetch("/api/request");
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to fetch requests");
            }

            set({ requests: result.data });
        } finally {
            set({ loadingRequests: false });
        }
    },

    fetchSkills: async () => {
        set({ loadingSkills: true });

        try {
            const response = await fetch("/api/skill");
            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Failed to fetch skills");
            }

            set({ skills: result.skills });
        } finally {
            set({ loadingSkills: false });
        }
    },

    createRequest: async (payload) => {
        set({ creatingRequest: true });

        try {
            const response = await fetch("/api/request", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                const validationMessage = result.errors
                    ?.map((error: any) =>
                        Object.values(error.constraints || {}).join(", ")
                    )
                    .filter(Boolean)
                    .join("\n");

                throw new Error(
                    validationMessage || result.message || "Failed to create request"
                );
            }

            await useQuickOpsStore.getState().fetchRequests();
        } finally {
            set({ creatingRequest: false });
        }
    },

    runAssignment: async () => {
        set({
            runningAssignment: true,
            assignmentResult: null
        });

        try {
            const response = await fetch("/api/assignment", {
                method: "POST"
            });

            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Assignment failed");
            }

            set({ assignmentResult: result.assignment });

            await Promise.all([
                useQuickOpsStore.getState().fetchRequests(),
                useQuickOpsStore.getState().fetchAgents()
            ]);
        } finally {
            set({ runningAssignment: false });
        }
    }
}));