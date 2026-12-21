import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { AgentSkill } from "./agent-skill.entity";
import type { Relation } from "typeorm";

@Entity()
export class Skill {
    @PrimaryGeneratedColumn()
    skill_id!: number

    @Column({ unique: true })
    skill!: string

    @OneToMany(() => AgentSkill, (agent_skill) => agent_skill.skill)
    agent_skill!: Relation<AgentSkill[]>
}