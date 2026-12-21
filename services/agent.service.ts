import { getDataSource } from "@/database/data-source";
import { Agent } from "@/entities/agent.entity";
import { Repository } from "typeorm";

export class AgentService {
    private agentRepository!: Repository<Agent>

    private initialized: Promise<void>

    constructor() {
        this.initialized = this.initializeRepositories();
    }

    private async initializeRepositories() {
        const datasource = await getDataSource();

        this.agentRepository = datasource.getRepository(Agent);
    }

    async getAgents() {
        await this.initialized;
        const agents = await this.agentRepository.query(`
        select
            a.agent_id,
            a.name,
            a.capacity,
            coalesce(sum(r.effort_points),0) as used_capacity,
            a.capacity - COALESCE(SUM(r.effort_points), 0) AS remaining_capacity,
            (
                    SELECT json_group_array(
                        json_object(
                            'skill_id', s.skill_id,
                            'skill', s.skill
                        )
                    )
                    FROM agent_skill ags
                    JOIN skill s ON s.skill_id = ags.skill_id
                    WHERE ags.agent_id = a.agent_id
                ) AS skills

            from agent as a
            left join request as r
            on a.agent_id = r.agent_id
            group by 
                a.agent_id,
                a.name,
                a.capacity
            ;
    `);


        return agents.map((agent: { skills: string; }) => ({
            ...agent,
            skills: JSON.parse(agent.skills)
        }));
    }
}


export const agentService = new AgentService()