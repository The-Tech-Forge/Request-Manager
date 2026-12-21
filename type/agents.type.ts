
export interface AgentsResponse {
    agent_id: number;
    name: string;
    capacity: number;
    used_capacity: number;
    remaining_capacity: number;
    skills: {
        skill_id: number,
        skill: string
    }[];
}