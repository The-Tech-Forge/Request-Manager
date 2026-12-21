import { DataSource } from "typeorm";
import seedData from "./seed.json"
import { Agent } from "@/entities/agent.entity";
import { Request } from "@/entities/request.entity";
import { Skill } from "@/entities/skill.entity";
import { AgentSkill } from "@/entities/agent-skill.entity";

export const seedDatabase = async (datasource: DataSource) => {
    await datasource.transaction(async (manager) => {
        console.log("********Seeding Started.*********")
        const agentRepo = manager.getRepository(Agent)
        const skillRepo = manager.getRepository(Skill)
        const agentSkill = manager.getRepository(AgentSkill)
        const requestRepo = manager.getRepository(Request)

        const agents = seedData.agents
        const requests = seedData.requests
        const skills = new Set<string>()
        for (const agent of agents) {
            for (const agentSkill of agent.skills) {
                skills.add(agentSkill)
            }
        }

        for (const req of requests) {
            skills.add(req.skill)
        }

        const storedSkills: Skill[] = []

        for (const skill of skills) {
            let existingSkill = await skillRepo.findOne({
                where: {
                    skill: skill
                }
            })

            if (!existingSkill) {
                existingSkill = await skillRepo.save({
                    skill: skill
                })
            }

            storedSkills.push(existingSkill)
        }

        for (const agent of agents) {
            let existingAgent = await agentRepo.findOne({
                where: {
                    agent_id: Number(agent.id.split("A")[1])
                }
            })

            if (!existingAgent) {
                const newAgent = await agentRepo.save({
                    name: agent.name,
                    capacity: agent.capacityPoints
                })

                for (const skillName of agent.skills) {
                    const skill = storedSkills.find((storedSkill) => storedSkill.skill === skillName)
                    if (!skill) continue

                    await agentSkill.save({
                        agent_id: newAgent.agent_id,
                        skill_id: skill.skill_id,
                        agent: newAgent,
                        skill: skill
                    })
                }
            }
        }

        for (const request of requests) {
            const existingRequest = await requestRepo.findOne({
                where: {
                    request_id: Number(request.id.split("R")[1])
                }
            })

            if (!existingRequest) {
                const skill = await skillRepo.findOne({
                    where: {
                        skill: request.skill
                    }
                })

                if (!skill) {
                    throw new Error("Skill Not Found in DB :" + request.skill)
                }

                await requestRepo.save({
                    request_id: Number(request.id.split("R")[1]),
                    title: request.title,
                    priority: request.priority,
                    skill: skill,
                    effort_points: request.effortPoints
                })
            }
        }

        console.log("******Seeding Completed.*********")

    })
}