// mechanics.js – bowling logic, hit detection, and scoring

/**
 * Returns a random ball direction
 */
export function randomDirection() {
    const dirs = ['left', 'right', 'straight'];
    return dirs[Math.floor(Math.random() * dirs.length)];
}

/**
 * Calculate timing quality based on ball position when key was pressed.
 * hitWindow: { start, end }  –  ball.x range where hit is possible
 * keyPressX: the ball.x at the moment the key was pressed (null = no press)
 * Returns: 'perfect' | 'good' | 'early' | 'late' | 'none'
 */
export function getTimingQuality(ball, hitWindow, keyPressX) {
    if (keyPressX === null) return 'none';
    const windowWidth = hitWindow.end - hitWindow.start;
    const center = hitWindow.start + windowWidth / 2;
    const dist = Math.abs(keyPressX - center);

    if (keyPressX < hitWindow.start) return 'early';
    if (keyPressX > hitWindow.end) return 'late';
    if (dist <= windowWidth * 0.2) return 'perfect';
    if (dist <= windowWidth * 0.45) return 'good';
    return 'late';
}

/**
 * Calculate runs and wicket status based on timing and direction
 */
export function calcOutcome(timingQuality, ballDirection, keyDirection) {
    // No key pressed at all
    if (timingQuality === 'none') {
        if (ballDirection === 'straight') {
            return { runs: 0, isWicket: true, label: 'BOWLED!' };
        }
        // Off-side/on-side delivery – lucky miss
        return { runs: 0, isWicket: false, label: 'Dot Ball' };
    }

    // Early or very late swing – possible edge/miss
    if (timingQuality === 'early') {
        return { runs: 0, isWicket: Math.random() < 0.35, label: 'Too Early!' };
    }
    if (timingQuality === 'late') {
        return { runs: 1, isWicket: false, label: 'Late Cut! 1 Run' };
    }

    // Wrong direction
    if (keyDirection && keyDirection !== ballDirection && ballDirection !== 'straight') {
        return { runs: 1, isWicket: false, label: 'Deflection! 1 Run' };
    }

    // Perfect or good timing
    if (timingQuality === 'perfect') {
        const rand = Math.random();
        if (rand < 0.4) return { runs: 6, isWicket: false, label: '🎉 SIX!' };
        return { runs: 4, isWicket: false, label: '🏏 FOUR!' };
    }

    // Good timing
    const rand = Math.random();
    if (rand < 0.5) return { runs: 2, isWicket: false, label: '2 Runs' };
    return { runs: 3, isWicket: false, label: '3 Runs' };
}
