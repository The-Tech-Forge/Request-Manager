import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Skill } from "./skill.entity";
import { Agent } from "./agent.entity";
import { Priority, RequestStatus, Reason } from "./request.enums";


@Entity()
export class Request {
    @PrimaryGeneratedColumn()
    request_id!: number

    @Column({ type: "varchar", length: 120 })
    title!: string

    @Column({ type: 'int', enum: Priority })
    priority!: Priority

    @ManyToOne(() => Skill)
    @JoinColumn({ name: "skill_id" })
    skill!: Skill

    @Column()
    effort_points!: number

    @Column({ type: 'varchar', default: RequestStatus.UNASSIGNED })
    status!: RequestStatus

    @Column({ type: 'varchar', nullable: true })
    reason!: Reason | null

    @CreateDateColumn()
    created_at!: Date

    @ManyToOne(() => Agent, { nullable: true })
    @JoinColumn({ name: "agent_id" })
    agent!: Agent | null
}