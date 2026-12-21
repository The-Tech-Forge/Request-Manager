import { agentService } from "@/services/agent.service";
import { skillService, SkillService } from "@/services/skill.service";
import { NextResponse } from "next/server";


export async function GET() {
    try {
        const skills = await skillService.getSkills()

        return NextResponse.json({
            status: true,
            skills: skills
        })
    } catch (error) {
        return NextResponse.json(
            { success: false, message: "Failed to fetch agents" },
            { status: 500 }
        );
    }
}