import { WARMUP_STEPS } from './exercises.js';
export function buildPhases(config, rotations) {
    const phases = [];
    const { warmup, workSec, changeSec } = config;
    if (warmup.enabled) {
        if (warmup.runMinutes > 0) {
            phases.push({ kind: 'run', durationSec: warmup.runMinutes * 60, rotation: 0, title: 'Corsa 1-2 km' });
        }
        for (const title of WARMUP_STEPS) {
            phases.push({ kind: 'warmup', durationSec: warmup.stepSeconds, rotation: 0, title });
        }
    }
    if (changeSec > 0)
        phases.push({ kind: 'prep', durationSec: changeSec, rotation: 0 });
    for (let r = 0; r < rotations; r++) {
        phases.push({ kind: 'work', durationSec: workSec, rotation: r });
        if (changeSec > 0 && r < rotations - 1) {
            phases.push({ kind: 'change', durationSec: changeSec, rotation: r + 1 });
        }
    }
    return phases;
}
export const newTimer = () => ({
    status: 'ready',
    phaseIndex: 0,
    phaseStartedAt: null,
    elapsedMs: 0,
});
export function position(timer, phases, now) {
    if (timer.status !== 'running') {
        return { status: timer.status, phaseIndex: timer.phaseIndex, elapsedMs: timer.elapsedMs };
    }
    let index = timer.phaseIndex;
    let elapsed = Math.max(0, now - (timer.phaseStartedAt ?? now));
    while (index < phases.length && elapsed >= phases[index].durationSec * 1000) {
        elapsed -= phases[index].durationSec * 1000;
        index++;
    }
    return index >= phases.length
        ? { status: 'finished', phaseIndex: phases.length - 1, elapsedMs: 0 }
        : { status: 'running', phaseIndex: index, elapsedMs: elapsed };
}
export function at(status, phaseIndex, elapsedMs, now) {
    return status === 'running'
        ? { status, phaseIndex, phaseStartedAt: now - elapsedMs, elapsedMs: 0 }
        : { status, phaseIndex, phaseStartedAt: null, elapsedMs };
}
//# sourceMappingURL=timer.js.map