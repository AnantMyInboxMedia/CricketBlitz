// gameState.js – factory for fresh game state

export function createGameState() {
    return {
        ballsDelivered: 0,
        wickets: 0,
        score: 0,
        maxBalls: 6,
        maxWickets: 3,
        isGameOver: false,
        phase: 'idle',        // 'idle' | 'bowling' | 'hit' | 'miss' | 'wicket' | 'result'
        lastOutcome: null,    // { runs, isWicket, label }
        showOutcome: false,
        showBoundary: false,
        boundaryType: 0,      // 4 or 6
        // Timing
        hitWindow: { start: 0, end: 0 },
        keyPressed: null,     // 'left' | 'right' | 'straight' | null
        keyPressTime: null,
    };
}

export function isGameOver(state) {
    return state.ballsDelivered >= state.maxBalls || state.wickets >= state.maxWickets;
}
