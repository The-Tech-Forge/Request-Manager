import { Entity, JoinColumn, ManyToOne, PrimaryColumn, PrimaryGeneratedColumn } from "typeorm";
import { Agent } from "./agent.entity";
import { Skill } from "./skill.entity";

@Entity()
export class AgentSkill {
    @PrimaryColumn()
    agent_id!: number

    @PrimaryColumn()
    skill_id!: number

    @ManyToOne(() => Agent)
    @JoinColumn({ name: "agent_id" })
    agent!: Agent

    @ManyToOne(() => Skill)
    @JoinColumn({ name: "skill_id" })
    skill!: Skill
}