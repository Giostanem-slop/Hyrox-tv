export const EXERCISES = [
    { id: 'run', name: 'Corsa', category: 'hyrox' },
    { id: 'skierg', name: 'SkiErg', category: 'hyrox' },
    { id: 'sled-push', name: 'Sled push', category: 'hyrox' },
    { id: 'sled-pull', name: 'Sled pull', category: 'hyrox' },
    { id: 'burpee-jump', name: 'Burpee broad jump', category: 'hyrox' },
    { id: 'rowing', name: 'Rowing', category: 'hyrox' },
    { id: 'farmers', name: 'Farmers carry', category: 'hyrox' },
    { id: 'lunges', name: 'Sandbag lunges', category: 'hyrox' },
    { id: 'wall-balls', name: 'Wall balls', category: 'hyrox' },
    { id: 'trx', name: 'Trazioni TRX', category: 'funzionale' },
    { id: 'step-up', name: 'Step up su cubo', category: 'funzionale' },
    { id: 'push-ups', name: 'Piegamenti', category: 'funzionale' },
    { id: 'kb-deadlift', name: 'Stacchi kettlebell', category: 'funzionale' },
    { id: 'kb-press', name: 'Spinte kettlebell', category: 'funzionale' },
];
export const WARMUP_STEPS = [
    'Burpees',
    'Skip alto',
    'Circonduzioni braccia',
    'Piegamenti',
    'Affondi',
];
export function exerciseName(id) {
    return EXERCISES.find((e) => e.id === id)?.name ?? id;
}
export function isExercise(id) {
    return EXERCISES.some((e) => e.id === id);
}
//# sourceMappingURL=exercises.js.map