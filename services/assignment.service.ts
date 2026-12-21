import { getDataSource } from "@/database/data-source";
import { Request } from "@/entities/request.entity";
import { Reason, RequestStatus } from "@/entities/request.enums";
import { Repository } from "typeorm";
import { agentService } from "./agent.service";
import { AgentsResponse } from "@/type/agents.type";

export class AssignmentService {
    private requestRepository!: Repository<Request>;

    private initialized: Promise<void>;

    constructor() {
        this.initialized = this.initializeRepositories();
    }

    private async initializeRepositories() {
        const datasource = await getDataSource();

        this.requestRepository = datasource.getRepository(Request);
        // this.skillRepository = datasource.getRepository(Skill);
    }

    async runAssignment() {
        await this.initialized;

        const requests = await this.requestRepository.find({
            where: {
                status: RequestStatus.UNASSIGNED
            },
            relations: {
                skill: true
            },
            select: {
                request_id: true,
                title: true,
                priority: true,
                effort_points: true,
                created_at: true,
                skill: {
                    skill_id: true,
                    skill: true
                }
            },
            order: {
                priority: 'ASC',
                created_at: 'ASC',
                request_id: 'ASC'
            }
        })


        const agents: AgentsResponse[] = await agentService.getAgents()

        let assignedCount = 0;
        const unassignedRequests: {
            request_id: number;
            title: string
            reason: Reason;
        }[] = [];
        for (const request of requests) {
            const eligibleAgents = agents.filter((agent) => {
                const hasSkill = agent.skills.some(
                    (skill) => skill.skill_id === request.skill.skill_id
                );

                const hasCapacity =
                    agent.remaining_capacity >= request.effort_points;

                return hasSkill && hasCapacity;
            })

            if (eligibleAgents.length === 0) {

                const hasMatchingSkill = agents.some((agent) =>
                    agent.skills.some(
                        (skill) => skill.skill_id === request.skill.skill_id
                    )
                );

                const reason = hasMatchingSkill
                    ? Reason.NO_CAPACITY
                    : Reason.NO_MATCHING_SKILL;

                await this.requestRepository.update(request.request_id, {
                    reason: reason
                })

                unassignedRequests.push({
                    request_id: request.request_id,
                    title: request.title,
                    reason: reason,
                })
                continue
            }

            eligibleAgents.sort((a, b) => {

                const remainingA =
                    a.remaining_capacity - request.effort_points;

                const remainingB =
                    b.remaining_capacity - request.effort_points;

                if (remainingA !== remainingB) {
                    return remainingB - remainingA;
                }

                return a.agent_id - b.agent_id;
            });

            const selectedAgent = eligibleAgents[0];

            await this.requestRepository.update(
                request.request_id,
                {
                    agent: {
                        agent_id: selectedAgent.agent_id
                    },
                    status: RequestStatus.ASSIGNED,
                    reason: null
                }
            )

            selectedAgent.remaining_capacity -= request.effort_points;
            selectedAgent.used_capacity += request.effort_points;

            assignedCount++
        }

        return {
            assignedCount,
            unassignedCount: unassignedRequests.length,
            unassignedRequests
        }

    }
}

export const assignmentService = new AssignmentService()