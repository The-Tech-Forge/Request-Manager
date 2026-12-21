import { Priority } from "@/entities/request.enums";
import { IsEnum, IsNotEmpty, IsNumber, IsString, Length } from "class-validator";

export class CreateRequestDTO {
    @IsString()
    @IsNotEmpty()
    @Length(3, 120)
    title!: string

    @IsEnum(Priority)
    priority!: Priority

    @IsNumber()
    @IsNotEmpty()
    skill_id!: number

    @IsNumber()
    @IsNotEmpty()
    effort_points!: number
}