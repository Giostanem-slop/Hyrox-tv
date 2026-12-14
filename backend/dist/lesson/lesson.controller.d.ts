import { MessageEvent } from '@nestjs/common';
import { type Observable } from 'rxjs';
import { CreateLessonDto, MoveGroupDto, MoveStudentDto, PhaseDto, PlanDto, StationDto, StudentRefDto } from './lesson.dto.js';
import { LessonService } from './lesson.service.js';
export declare class ScreenController {
    private readonly lessons;
    constructor(lessons: LessonService);
    health(): {
        ok: boolean;
    };
    state(): {
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    };
    stream(): Observable<MessageEvent>;
}
export declare class LessonController {
    private readonly lessons;
    constructor(lessons: LessonService);
    auth(): {
        ok: boolean;
    };
    lastSetup(): {
        setup: {
            presentIds: string[];
            config: import("../domain/types.js").LessonConfig;
            stations: string[];
            rotations: number;
        } | null;
    };
    create(dto: CreateLessonDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    close(): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    plan(dto: PlanDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    shuffle(): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    start(): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    pause(): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    resume(): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    skip(dto: PhaseDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    back(dto: PhaseDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    addMinute(dto: PhaseDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    station(index: number, dto: StationDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    moveGroup(dto: MoveGroupDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    moveStudent(dto: MoveStudentDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    addStudent(dto: StudentRefDto): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
    removeStudent(id: string): Promise<{
        serverNow: number;
        lesson: null;
    } | {
        serverNow: number;
        lesson: {
            config: import("../domain/types.js").LessonConfig;
            rotations: number;
            phases: import("../domain/types.js").Phase[];
            timer: import("../domain/types.js").Timer;
            stations: {
                id: string;
                name: string;
            }[];
            groups: {
                id: string;
                station: number;
                members: {
                    id: string;
                    name: string;
                }[];
            }[];
        };
    }>;
}
