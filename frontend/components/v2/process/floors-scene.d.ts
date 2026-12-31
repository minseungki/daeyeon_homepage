export const STATIONS: { x: number; y: number }[];
export function createProcessScene(
    host: HTMLElement,
    options?: { onFrame?: (project: (x: number, y: number, z: number) => [number, number]) => void }
): {
    focus(i: number | null): void;
    setPlaying(on: boolean): void;
    isPlaying(): boolean;
    dispose(): void;
};
