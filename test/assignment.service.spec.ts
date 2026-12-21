import { agentService } from "@/services/agent.service";
import { Reason, RequestStatus } from "@/entities/request.enums";
import { AgentsResponse } from "@/type/agents.type";

jest.mock("@/services/agent.service", () => ({
    agentService: {
        getAgents: jest.fn()
    }
}));

jest.mock("@/database/data-source", () => ({
    getDataSource: jest.fn().mockResolvedValue({
        getRepository: jest.fn()
    })
}));

import { AssignmentService } from "@/services/assignment.service";

describe("AssignmentService", () => {
    let service: AssignmentService;
    let requestRepository: {
        find: jest.Mock;
        update: jest.Mock;
    };

    const createRequest = (
        requestId: number,
        skillId: number,
        effortPoints: number
    ) => ({
        request_id: requestId,
        title: `Request ${requestId}`,
        priority: 1,
        skill: {
            skill_id: skillId,
            skill: "api"
        },
        effort_points: effortPoints
    });

    const createAgent = (
        agentId: number,
        skillIds: number[],
        remainingCapacity: number
    ): AgentsResponse => ({
        agent_id: agentId,
        name: `Agent ${agentId}`,
        capacity: remainingCapacity,
        used_capacity: 0,
        remaining_capacity: remainingCapacity,
        skills: skillIds.map((skillId) => ({
            skill_id: skillId,
            skill: "api"
        }))
    });

    beforeEach(() => {
        jest.clearAllMocks();

        requestRepository = {
            find: jest.fn(),
            update: jest.fn().mockResolvedValue({ affected: 1 })
        };

        service = Object.create(
            AssignmentService.prototype
        ) as AssignmentService;

        (service as any).initialized = Promise.resolve();
        (service as any).requestRepository = requestRepository;
    });

    it("should leave request unassigned when no agent has the required skill", async () => {
        const request = createRequest(101, 4, 1);

        requestRepository.find.mockResolvedValue([request]);

        const agents = [
            createAgent(1, [1, 2], 4),
            createAgent(2, [1, 3], 5),
            createAgent(3, [2, 3], 3)
        ];

        jest.mocked(agentService.getAgents).mockResolvedValue(agents);

        const result = await service.runAssignment();

        expect(result.assignedCount).toBe(0);
        expect(result.unassignedCount).toBe(1);

        expect(result.unassignedRequests).toEqual([
            {
                request_id: 101,
                title: "Request 101",
                reason: Reason.NO_MATCHING_SKILL
            }
        ]);

        expect(requestRepository.update).toHaveBeenCalledWith(
            101,
            { reason: Reason.NO_MATCHING_SKILL }
        );
    });

    it("should leave request unassigned when matching agents have insufficient capacity", async () => {
        const request = createRequest(102, 1, 3);

        requestRepository.find.mockResolvedValue([request]);

        const agents = [
            createAgent(1, [1, 2], 2),
            createAgent(2, [1, 3], 1)
        ];

        jest.mocked(agentService.getAgents).mockResolvedValue(agents);

        const result = await service.runAssignment();

        expect(result.assignedCount).toBe(0);
        expect(result.unassignedCount).toBe(1);

        expect(result.unassignedRequests).toEqual([
            {
                request_id: 102,
                title: "Request 102",
                reason: Reason.NO_CAPACITY
            }
        ]);

        expect(requestRepository.update).toHaveBeenCalledWith(
            102,
            { reason: Reason.NO_CAPACITY }
        );
    });

    it("should assign request to the agent with the lowest ID when remaining capacities are equal", async () => {
        const request = createRequest(103, 1, 2);

        requestRepository.find.mockResolvedValue([request]);

        const agents = [
            createAgent(2, [1], 5),
            createAgent(1, [1], 5)
        ];

        jest.mocked(agentService.getAgents).mockResolvedValue(agents);

        const result = await service.runAssignment();

        expect(result.assignedCount).toBe(1);
        expect(result.unassignedCount).toBe(0);

        expect(requestRepository.update).toHaveBeenCalledWith(
            103,
            expect.objectContaining({
                agent: { agent_id: 1 },
                status: RequestStatus.ASSIGNED,
                reason: null
            })
        );
    });

    it("should not reassign already assigned requests when assignment runs again", async () => {
        const request = createRequest(104, 1, 2);

        requestRepository.find
            .mockResolvedValueOnce([request])
            .mockResolvedValueOnce([]);

        const agents = [
            createAgent(1, [1], 5)
        ];

        jest.mocked(agentService.getAgents).mockResolvedValue(agents);

        const firstResult = await service.runAssignment();

        expect(firstResult.assignedCount).toBe(1);
        expect(firstResult.unassignedCount).toBe(0);

        expect(requestRepository.update).toHaveBeenCalledTimes(1);

        const secondResult = await service.runAssignment();

        expect(secondResult.assignedCount).toBe(0);
        expect(secondResult.unassignedCount).toBe(0);

        expect(requestRepository.update).toHaveBeenCalledTimes(1);
    });
});