export function createProcessScene(
    host: HTMLElement,
    options?: { onFrame?: (points: [number, number][], xray: boolean) => void }
): {
    focus(i: number | null): void;
    setXray(on: boolean): void;
    setPlaying(on: boolean): void;
    isPlaying(): boolean;
    dispose(): void;
};
