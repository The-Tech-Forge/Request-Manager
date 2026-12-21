import { AgentSkill } from "@/entities/agent-skill.entity";
import { Agent } from "@/entities/agent.entity";
import { Request } from "@/entities/request.entity";
import { Skill } from "@/entities/skill.entity";
import { DataSource } from "typeorm";
import { seedDatabase } from "./seed";


export const AppDataSource = new DataSource({
    type: "better-sqlite3",
    database: "quickops.sqlite",
    synchronize: true,
    logging: false,
    entities: [
        Agent,
        Skill,
        AgentSkill,
        Request
    ]
})

const globalForTypeORM = globalThis as typeof globalThis & {
    dataSource?: DataSource,
    dataSourcePromise?: Promise<DataSource>
}

export const getDataSource = async (): Promise<DataSource> => {

    if (globalForTypeORM.dataSource?.isInitialized) {
        return globalForTypeORM.dataSource
    }

    if (!globalForTypeORM.dataSourcePromise) {
        globalForTypeORM.dataSourcePromise = AppDataSource.initialize()
            .then(async (datasource) => {
                await seedDatabase(datasource)
                globalForTypeORM.dataSource = datasource
                return datasource
            }).catch((err) => {
                globalForTypeORM.dataSourcePromise = undefined
                throw err
            })
    }

    return globalForTypeORM.dataSourcePromise
}