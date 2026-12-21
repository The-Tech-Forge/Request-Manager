import { agentService } from "@/services/agent.service";
import { NextResponse } from "next/server";


export async function GET() {
    try {
        const agents = await agentService.getAgents()

        return NextResponse.json({
            status: true,
            agents: agents
        })
    } catch (error) {
        return NextResponse.json(
            { success: false, message: "Failed to fetch agents" },
            { status: 500 }
        );
    }
}