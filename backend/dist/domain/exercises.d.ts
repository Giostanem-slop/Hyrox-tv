export interface Exercise {
    id: string;
    name: string;
    category: 'hyrox' | 'funzionale';
}
export declare const EXERCISES: readonly Exercise[];
export declare const WARMUP_STEPS: readonly ["Burpees", "Skip alto", "Circonduzioni braccia", "Piegamenti", "Affondi"];
export declare function exerciseName(id: string): string;
export declare function isExercise(id: string): boolean;
