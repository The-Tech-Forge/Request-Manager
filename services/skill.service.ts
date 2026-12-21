import { getDataSource } from "@/database/data-source";
import { Skill } from "@/entities/skill.entity";
import { Repository } from "typeorm";

export class SkillService {
    private skillRepository!: Repository<Skill>

    private initialized: Promise<void>

    constructor() {
        this.initialized = this.initializeRepositories();
    }

    private async initializeRepositories() {
        const datasource = await getDataSource();

        this.skillRepository = datasource.getRepository(Skill);
    }

    async getSkills() {
        await this.initialized;
        const skills = await this.skillRepository.find()
        return skills;
    }
}

export const skillService = new SkillService()