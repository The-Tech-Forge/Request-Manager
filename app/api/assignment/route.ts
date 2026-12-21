
import { assignmentService } from "@/services/assignment.service";
import { NextResponse } from "next/server";


export async function POST() {
    try {
        const assignment = await assignmentService.runAssignment()

        return NextResponse.json({
            status: true,
            assignment: assignment
        })
    } catch (error) {
        console.log(error)
        return NextResponse.json(
            { success: false, message: "Failed to Assign request to agent" },
            { status: 500 }
        );
    }
}