export interface Skill {
    skill_id: number;
    skill: string;
}

export interface Agent {
    agent_id: number;
    name: string;
    capacity: number;
    used_capacity: number;
    remaining_capacity: number;
    skills: Skill[];
}

export interface Request {
    request_id: number;
    title: string;
    priority: string;
    skill: Skill;
    effort_points: number;
    status: "ASSIGNED" | "UNASSIGNED";
    reason: "NO_CAPACITY" | "NO_MATCHING_SKILL" | null;
    created_at: string;
    agent: {
        agent_id: number;
        name: string;
        capacity: number;
    } | null;
}

export interface CreateRequestPayload {
    title: string;
    priority: number;
    skill_id: number;
    effort_points: number;
}

export interface AssignmentResult {
    assignedCount: number;
    unassignedCount: number;
    unassignedRequests: {
        request_id: number;
        title: string;
        reason: string;
    }[];
}