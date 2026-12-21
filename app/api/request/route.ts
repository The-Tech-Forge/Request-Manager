import { NextRequest, NextResponse } from "next/server";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { CreateRequestDTO } from "@/dto/create-request.dto";
import { requestService } from "@/services/request.service";

export async function GET() {
    try {
        const requests = await requestService.getAllRequests();

        return NextResponse.json({
            success: true,
            data: requests
        });

    } catch (error) {
        console.error("Get requests error:", error);

        return NextResponse.json(
            { success: false, message: "Failed to fetch requests" },
            { status: 500 }
        );
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();

        const dto = plainToInstance(CreateRequestDTO, body);

        const errors = await validate(dto);

        if (errors.length > 0) {
            return NextResponse.json({
                success: false,
                message: "Validation failed",
                errors
            }, { status: 400 });
        }

        const request = await requestService.createRequest(dto);

        return NextResponse.json({
            success: true,
            message: "Request created successfully",
            data: request
        }, { status: 201 });

    } catch (error) {
        return NextResponse.json(
            { success: false, message: "Failed to create request" },
            { status: 500 }
        );
    }
}