/**
 * TEMPORARY diagnostics for https://github.com/jellyfin/jellyfin-web/issues/8938.
 * Traces the playback start sequence to the console. Not meant to be merged.
 */
const PREFIX = '[8938]';

let startTime = performance.now();
let sampler: ReturnType<typeof setInterval> | undefined;

const elapsed = () => `+${((performance.now() - startTime) / 1000).toFixed(2)}s`;

export const describePlayer = (player: unknown) => {
    if (player === undefined) return 'undefined';
    if (player === null) return 'null';
    return (player as { name?: string }).name || 'player';
};

export function trace(message: string, ...args: unknown[]) {
    console.log(`${PREFIX} ${elapsed()} ${message}`, ...args);
}

export function traceError(message: string, ...args: unknown[]) {
    console.error(`${PREFIX} ${elapsed()} ${message}`, ...args);
}

/** Resets the clock; called when a playback attempt starts. */
export function startTrace(message: string, ...args: unknown[]) {
    startTime = performance.now();
    trace(message, ...args);
}

/**
 * Logs every change of the media element's `paused` state and of the route for 30 seconds.
 * `paused` turns false right away when `play()` is called, but only once buffered when the
 * element starts on its own through the `autoplay` attribute.
 */
export function samplePausedState(elem: HTMLMediaElement) {
    clearInterval(sampler);

    let lastPaused: boolean | undefined;
    let lastHash: string | undefined;
    const stopAt = performance.now() + 30000;

    sampler = setInterval(() => {
        if (elem.paused !== lastPaused || window.location.hash !== lastHash) {
            lastPaused = elem.paused;
            lastHash = window.location.hash;
            trace(`<video> paused=${elem.paused} currentTime=${elem.currentTime.toFixed(2)} readyState=${elem.readyState} route=${window.location.hash}`);
        }

        if (performance.now() > stopAt) {
            clearInterval(sampler);
            trace('<video> sampling stopped');
        }
    }, 100);
}
