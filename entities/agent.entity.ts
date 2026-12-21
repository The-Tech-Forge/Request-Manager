import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { AgentSkill } from "./agent-skill.entity";
import { Request } from "./request.entity";

@Entity()
export class Agent {
    @PrimaryGeneratedColumn()
    agent_id!: number

    @Column()
    name!: string

    @Column()
    capacity!: number

    @OneToMany(() => AgentSkill, (agent_skill) => agent_skill.agent)
    agent_skills!: AgentSkill[]

    @OneToMany(() => Request, (req) => req.agent)
    request!: Request[]
}