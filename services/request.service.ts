import { Repository } from "typeorm";
import { getDataSource } from "@/database/data-source";
import { Request } from "@/entities/request.entity";
import { Skill } from "@/entities/skill.entity";
import { CreateRequestDTO } from "@/dto/create-request.dto";
import { RequestStatus } from "@/entities/request.enums";

export class RequestService {

    private requestRepository!: Repository<Request>;
    private skillRepository!: Repository<Skill>;

    private initialized: Promise<void>;

    constructor() {
        this.initialized = this.initializeRepositories();
    }

    private async initializeRepositories() {
        const datasource = await getDataSource();

        this.requestRepository = datasource.getRepository(Request);
        this.skillRepository = datasource.getRepository(Skill);
    }

    async createRequest(dto: CreateRequestDTO) {

        await this.initialized;

        const skill = await this.skillRepository.findOne({
            where: { skill_id: dto.skill_id }
        });

        if (!skill) {
            throw new Error("Invalid skill");
        }

        const request = this.requestRepository.save({
            title: dto.title,
            priority: dto.priority,
            skill,
            effort_points: dto.effort_points,
            status: RequestStatus.UNASSIGNED
        });

        return request
    }

    async getAllRequests() {

        await this.initialized;

        return this.requestRepository.find({
            relations: {
                skill: true,
                agent: true
            },
            order: {
                created_at: "ASC"
            }
        });
    }
}

export const requestService = new RequestService();