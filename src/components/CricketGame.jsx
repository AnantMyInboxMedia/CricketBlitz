import { useEffect, useRef, useState, useCallback } from 'react';
import { createGameState } from '../game/gameState';
import { randomDirection, calcOutcome } from '../game/mechanics';
import { preloadSounds, playSound } from '../game/audio';
import {
    drawField, drawCrowd, drawBowler, drawBatsman,
    drawBall, drawWickets, drawOutcomeFlash, drawBoundaryEffect, drawHitTrail, drawHitBall
} from '../game/entities';
import Scoreboard from './Scoreboard';
import GameOver from './GameOver';
import './CricketGame.css';

// Ball path configuration:
// Ball travels from bowler position (W*0.5, H*0.47) DOWN toward batsman crease (H*0.84)
// ALL directions converge near the batsman – "left" & "right" only deviate slightly
const BALL_SPEED_BASE = 5.5;

// Hit window: ball.y range where batsman can hit (near the crease)
function getHitWindow(H) {
    return { start: H * 0.78, end: H * 0.88 };
}

export default function CricketGame({ playerName }) {
    const canvasRef = useRef(null);

    // React state – only for overlay UI
    const [score, setScore] = useState(0);
    const [wickets, setWickets] = useState(0);
    const [ballsLeft, setBallsLeft] = useState(6);
    const [gameOver, setGameOver] = useState(false);
    const [finalScore, setFinalScore] = useState(0);

    // Mutable game state (useRef – no re-renders)
    const stateRef = useRef(createGameState());
    const frameRef = useRef(0);
    const rafRef = useRef(null);

    // Ball entity ref
    const ballRef = useRef({
        x: 0, y: 0, active: false,
        dx: 0, dy: 0,
        direction: 'straight',
        perspScale: 0.5,
        hitRegistered: false,
    });

    // Hit trail for visual feedback
    const trailRef = useRef([]);

    // Animation states
    const bowlerPhaseRef = useRef('idle');
    const bowlerFrameRef = useRef(0);
    const swingRef = useRef('idle');
    const swingFrameRef = useRef(0);   // counts up while swing animation plays
    const outcomeAlphaRef = useRef(0);
    const outcomeLabelRef = useRef('');
    const boundaryFrameRef = useRef(-1);
    const boundaryTypeRef = useRef(0);
    const wicketScatteredRef = useRef(false);
    const wicketFrameRef = useRef(0);
    const cheeringRef = useRef(false);
    const deliveryTimeoutRef = useRef(null);
    const pauseRef = useRef(false);

    // Beat tracking for swing timing feedback
    const swingFlashRef = useRef(0); // frames since swing

    // Key press tracking (stores ball.y at time of key press)
    const keyPressedRef = useRef(null);
    const keyPressYRef = useRef(null);

    // Post-hit ball (separate from the incoming ball)
    const hitBallRef = useRef({ active: false, x: 0, y: 0, dx: 0, dy: 0, type: 0, perspScale: 1.2, trail: [] });

    const dimRef = useRef({ W: 900, H: 506 });

    // ─── Start next delivery ──────────────────────────────────────────────────
    const startDelivery = useCallback(() => {
        const gs = stateRef.current;
        if (gs.isGameOver) return;

        const dir = randomDirection();
        const { W, H } = dimRef.current;

        keyPressedRef.current = null;
        keyPressYRef.current = null;
        swingRef.current = 'idle';
        swingFrameRef.current = 0;
        outcomeLabelRef.current = '';
        outcomeAlphaRef.current = 0;
        wicketScatteredRef.current = false;
        pauseRef.current = false;
        trailRef.current = [];
        swingFlashRef.current = 0;
        hitBallRef.current = { active: false, x: 0, y: 0, dx: 0, dy: 0, type: 0, perspScale: 1.2, trail: [] };

        // Ball starts at bowler's hand position
        const startX = W * 0.5;
        const startY = H * 0.47;

        // All balls end near the batsman. Direction only adds a slight lateral offset.
        // Left → ball swings to batsman's off-side (left of pitch from viewer)
        // Right → ball swings to batsman's leg-side (right of pitch)
        let targetX = W * 0.5;
        if (dir === 'left') targetX = W * 0.5 - W * 0.06;
        if (dir === 'right') targetX = W * 0.5 + W * 0.06;
        const targetY = H * 0.85;

        // Perspective: ball gets bigger as it approaches (scale 0.5 → 1.2)
        const totalDist = Math.sqrt((targetX - startX) ** 2 + (targetY - startY) ** 2);
        const speed = BALL_SPEED_BASE;
        const dx = ((targetX - startX) / totalDist) * speed;
        const dy = ((targetY - startY) / totalDist) * speed;

        ballRef.current = {
            x: startX, y: startY,
            dx, dy,
            active: true,
            direction: dir,
            perspScale: 0.5,
            hitRegistered: false,
            targetX, targetY,
            totalDist,
            startY,
        };

        bowlerPhaseRef.current = 'bowling';
        cheeringRef.current = false;
    }, []);

    // ─── Apply outcome ────────────────────────────────────────────────────────
    function applyOutcome(outcome, gs) {
        gs.score += outcome.runs;
        if (outcome.isWicket) gs.wickets += 1;
        gs.ballsDelivered += 1;

        outcomeLabelRef.current = outcome.label;
        outcomeAlphaRef.current = 2.5;

        setScore(gs.score);
        setWickets(gs.wickets);
        setBallsLeft(Math.max(0, gs.maxBalls - gs.ballsDelivered));

        // ── Start swing animation ────────────────────────────────────────────
        if (!outcome.isWicket && swingRef.current !== 'idle') {
            swingFrameRef.current = 1;
        }

        // ── Launch post-hit ball ─────────────────────────────────────────────
        const { W, H } = dimRef.current;
        const ball = ballRef.current;

        if (!outcome.isWicket && outcome.runs > 0) {
            const hitX = ball.x;
            const hitY = ball.y;

            let hdx, hdy;
            if (outcome.runs === 6) {
                // SIX: arc steeply upward toward the crowd
                const crowd_targetX = W * 0.5 + (swingRef.current === 'left' ? -W * 0.25 : swingRef.current === 'right' ? W * 0.25 : (Math.random() - 0.5) * W * 0.3);
                const crowd_targetY = H * 0.08; // near the crowd at the top
                const dist = Math.sqrt((crowd_targetX - hitX) ** 2 + (crowd_targetY - hitY) ** 2);
                const speed = 12;
                hdx = ((crowd_targetX - hitX) / dist) * speed;
                hdy = ((crowd_targetY - hitY) / dist) * speed;
            } else {
                // FOUR: skim fast at low angle toward the boundary edge
                const side = swingRef.current === 'left' ? -1 : swingRef.current === 'right' ? 1 : (Math.random() < 0.5 ? -1 : 1);
                const boundary_targetX = W * 0.5 + side * W * 0.48;
                const boundary_targetY = H * 0.90;
                const dist = Math.sqrt((boundary_targetX - hitX) ** 2 + (boundary_targetY - hitY) ** 2);
                const speed = 11;
                hdx = ((boundary_targetX - hitX) / dist) * speed;
                hdy = ((boundary_targetY - hitY) / dist) * speed;
            }

            hitBallRef.current = {
                active: true,
                x: hitX,
                y: hitY,
                dx: hdx,
                dy: hdy,
                type: outcome.runs >= 6 ? 6 : 4,
                perspScale: 1.2,
                gravity: outcome.runs >= 6 ? 0.18 : -0.04, // SIX: arc up then fall; FOUR: slight dip
                trail: [],
            };
        }

        if (outcome.isWicket) {
            playSound('wicket');
            wicketScatteredRef.current = true;
            wicketFrameRef.current = 0;
        } else if (outcome.runs >= 4) {
            playSound('cheer');
            cheeringRef.current = true;
            boundaryFrameRef.current = 0;
            boundaryTypeRef.current = outcome.runs;
        } else if (outcome.runs > 0) {
            playSound('clap');
            playSound('hit');
        } else {
            playSound('hit');
        }

        ballRef.current.active = false;
        pauseRef.current = true;

        if (gs.ballsDelivered >= gs.maxBalls || gs.wickets >= gs.maxWickets) {
            gs.isGameOver = true;
            setTimeout(() => {
                setFinalScore(gs.score);
                setGameOver(true);
            }, 2500);
            return;
        }

        const delay = outcome.runs >= 4 ? 2800 : outcome.isWicket ? 2400 : 1800;
        deliveryTimeoutRef.current = setTimeout(() => {
            startDelivery();
        }, delay);
    }

    // ─── Game loop ────────────────────────────────────────────────────────────
    useEffect(() => {
        const canvas = canvasRef.current;

        function resize() {
            const container = canvas.parentElement;
            const cw = container.clientWidth;
            const ch = container.clientHeight;
            const aspect = 16 / 9;
            let w = cw, h = w / aspect;
            if (h > ch) { h = ch; w = h * aspect; }
            canvas.width = w;
            canvas.height = h;
            dimRef.current = { W: w, H: h };
        }

        resize();
        window.addEventListener('resize', resize);
        preloadSounds();
        setTimeout(() => startDelivery(), 1500);

        const handleKeyDown = (e) => {
            if (pauseRef.current) return;
            const ball = ballRef.current;
            if (!ball.active) return;

            let dir = null;
            if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dir = 'left';
            else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dir = 'right';
            else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') dir = 'straight';
            else return;

            e.preventDefault();
            if (keyPressedRef.current !== null) return; // already swung this delivery

            // Record which direction and when
            keyPressedRef.current = dir;
            keyPressYRef.current = ball.y;
            swingRef.current = dir;
            swingFlashRef.current = 1;

            // ── INSTANT HIT EVALUATION ──────────────────────────────────────
            // Don't wait for the ball to reach the zone — evaluate now.
            // If the ball hasn't arrived yet (too early), it's 'early'.
            // If it's in or past the crease, it's a good/perfect hit.
            const hitWindow = getHitWindow(dimRef.current.H);
            let finalQuality;

            if (ball.y < hitWindow.start * 0.6) {
                // Way too early — ball barely off bowler's hand
                finalQuality = 'early';
            } else if (ball.y < hitWindow.start) {
                // Slightly early but reachable — treat as good
                finalQuality = 'good';
            } else if (ball.y <= hitWindow.end) {
                // In the perfect/good zone
                const zoneCenter = (hitWindow.start + hitWindow.end) / 2;
                const halfZone = (hitWindow.end - hitWindow.start) / 2;
                const dist = Math.abs(ball.y - zoneCenter);
                finalQuality = dist <= halfZone * 0.5 ? 'perfect' : 'good';
            } else {
                // Ball already past — late
                finalQuality = 'late';
            }

            ball.hitRegistered = true;
            trailRef.current = [];

            const outcome = calcOutcome(finalQuality, ball.direction, dir);
            applyOutcome(outcome, stateRef.current);
        };


        window.addEventListener('keydown', handleKeyDown);

        // ── Main game loop ────────────────────────────────────────────────────────
        function gameLoop() {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            const { W, H } = dimRef.current;
            const frame = frameRef.current;
            const ball = ballRef.current;

            ctx.clearRect(0, 0, W, H);

            // 1. Field & environment
            drawField(ctx, W, H);
            drawCrowd(ctx, W, H, frame, cheeringRef.current);

            // 2. Bowler (far end)
            drawBowler(ctx, W, H, bowlerPhaseRef.current, bowlerFrameRef.current);

            // 4. Ball (between bowler and batsman, travels down)
            drawHitTrail(ctx, trailRef.current);
            drawBall(ctx, ball);

            // Post-hit ball trajectory
            drawHitBall(ctx, hitBallRef.current);

            // 5. Batsman IN FRONT of wickets (drawn LAST so he appears in front)
            drawBatsman(ctx, W, H, swingRef.current, swingFrameRef.current, frame, wicketScatteredRef.current && ball.hitRegistered);

            // 3. Wickets (batting crease area, BEFORE batsman so batsman is drawn on top)
            drawWickets(ctx, W, H, wicketScatteredRef.current, wicketFrameRef.current);
            
            // 6. Overlays
            if (boundaryFrameRef.current >= 0) {
                drawBoundaryEffect(ctx, W, H, boundaryTypeRef.current, boundaryFrameRef.current);
                boundaryFrameRef.current += 1;
                if (boundaryFrameRef.current > 90) {
                    boundaryFrameRef.current = -1;
                    cheeringRef.current = false;
                }
            }

            if (outcomeAlphaRef.current > 0) {
                drawOutcomeFlash(ctx, W, H, outcomeLabelRef.current, outcomeAlphaRef.current);
                outcomeAlphaRef.current -= 0.015;
            }

            // Swing timing flash overlay
            if (swingFlashRef.current > 0 && swingFlashRef.current < 8) {
                const flashAlpha = (8 - swingFlashRef.current) / 8 * 0.18;
                const flashColor = swingRef.current === 'left' ? 'rgba(100,180,255,' : swingRef.current === 'right' ? 'rgba(255,180,100,' : 'rgba(100,255,180,';
                ctx.fillStyle = flashColor + flashAlpha + ')';
                ctx.fillRect(0, 0, W, H);
                swingFlashRef.current += 1;
            }

            // 7. Key input hint – show timing bar
            if (ball.active && !pauseRef.current) {
                drawTimingBar(ctx, W, H, ball);
            }

            // ── Update ball position ────────────────────────────────────────────────
            if (ball.active && !pauseRef.current) {
                ball.x += ball.dx;
                ball.y += ball.dy;

                // Update perspective scale: 0.5 at top, 1.25 at bottom
                const progress = (ball.y - ball.startY) / (ball.targetY - ball.startY);
                ball.perspScale = 0.5 + progress * 0.75;

                // Build trail
                trailRef.current.push({ x: ball.x, y: ball.y });
                if (trailRef.current.length > 12) trailRef.current.shift();

                // Safety net: ball travelled past screen with no key pressed → dot/bowled
                if (ball.y > H + 20) {
                    if (!ball.hitRegistered) {
                        ball.hitRegistered = true;
                        const outcome = calcOutcome('none', ball.direction, null);
                        applyOutcome(outcome, stateRef.current);
                    } else {
                        ball.active = false;
                    }
                }
            }

            if (wicketScatteredRef.current) wicketFrameRef.current += 1;

            // ── Swing animation counter ──────────────────────────────────────
            if (swingFrameRef.current > 0) {
                swingFrameRef.current += 1;
                // Keep at last frame value (don't reset) so bat stays in swung position
                // Reset will happen on next delivery
            }

            // ── Post-hit ball physics ──────────────────────────────────────
            const hb = hitBallRef.current;
            if (hb.active) {
                hb.trail.push({ x: hb.x, y: hb.y });
                if (hb.trail.length > 18) hb.trail.shift();

                hb.x += hb.dx;
                hb.y += hb.dy;
                hb.dy += hb.gravity; // gravity effect: SIX arcs over, FOUR stays low

                // Update perspective scale based on Y position
                if (hb.type === 6) {
                    // SIX: gets smaller as it goes up (into the crowd)
                    const p = Math.max(0, Math.min(1, 1 - (hb.y / (H * 0.5))));
                    hb.perspScale = 1.2 - p * 0.9;
                } else {
                    // FOUR: stays large and gets slightly bigger as it reaches boundary
                    hb.perspScale = 1.1 + Math.max(0, (hb.y - H * 0.7) / (H * 0.3)) * 0.3;
                }

                // Deactivate when ball exits screen
                if (hb.x < -50 || hb.x > W + 50 || hb.y < -60 || hb.y > H + 60) {
                    hb.active = false;
                }
            }

            bowlerFrameRef.current = ball.active ? bowlerFrameRef.current + 1 : 0;
            frameRef.current += 1;

            rafRef.current = requestAnimationFrame(gameLoop);
        }

        rafRef.current = requestAnimationFrame(gameLoop);

        return () => {
            cancelAnimationFrame(rafRef.current);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('resize', resize);
            clearTimeout(deliveryTimeoutRef.current);
        };
    }, [startDelivery]);

    // ─── Timing bar drawing ───────────────────────────────────────────────────
    function drawTimingBar(ctx, W, H, ball) {
        const hitWindow = getHitWindow(H);
        const barW = W * 0.28;
        const barH = 12;
        const barX = W / 2 - barW / 2;
        const barY = H * 0.92;

        // Track
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.roundRect(barX, barY, barW, barH, barH / 2);
        ctx.fill();

        // Zone bands
        const zoneData = [
            { label: 'EARLY', color: 'rgba(255,100,100,0.7)', w: 0.15 },
            { label: 'GOOD', color: 'rgba(255,200,50,0.7)', w: 0.20 },
            { label: 'PERF', color: 'rgba(0,229,160,0.9)', w: 0.30 },
            { label: 'GOOD', color: 'rgba(255,200,50,0.7)', w: 0.20 },
            { label: 'LATE', color: 'rgba(255,100,100,0.7)', w: 0.15 },
        ];
        let xOff = 0;
        zoneData.forEach(({ color, w }) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.roundRect(barX + xOff * barW, barY, w * barW, barH, 0);
            ctx.fill();
            xOff += w;
        });

        // Ball indicator – horizontal position proportional to ball's Y progress
        const progress = Math.max(0, Math.min(1, (ball.y - (H * 0.47)) / (hitWindow.end - H * 0.47)));
        const indicatorX = barX + progress * barW;

        // Glow behind indicator
        const glow = ctx.createRadialGradient(indicatorX, barY + barH / 2, 0, indicatorX, barY + barH / 2, 14);
        glow.addColorStop(0, 'rgba(255,255,255,0.6)');
        glow.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(indicatorX, barY + barH / 2, 14, 0, Math.PI * 2);
        ctx.fill();

        // Indicator diamond
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.save();
        ctx.translate(indicatorX, barY + barH / 2);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-5, -5, 10, 10);
        ctx.restore();

        // Label
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = '10px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('HIT TIMING', W / 2, barY + barH + 14);
    }

    // ─── Restart ──────────────────────────────────────────────────────────────
    const handleRestart = () => {
        stateRef.current = createGameState();
        ballRef.current = { x: 0, y: 0, active: false, dx: 0, dy: 0, direction: 'straight', perspScale: 0.5, hitRegistered: false };
        trailRef.current = [];
        hitBallRef.current = { active: false, x: 0, y: 0, dx: 0, dy: 0, type: 0, perspScale: 1.2, trail: [] };
        frameRef.current = 0;
        bowlerPhaseRef.current = 'idle';
        swingRef.current = 'idle';
        swingFrameRef.current = 0;
        outcomeAlphaRef.current = 0;
        outcomeLabelRef.current = '';
        boundaryFrameRef.current = -1;
        cheeringRef.current = false;
        wicketScatteredRef.current = false;
        wicketFrameRef.current = 0;
        pauseRef.current = false;
        keyPressedRef.current = null;
        keyPressYRef.current = null;

        setScore(0); setWickets(0); setBallsLeft(6);
        setGameOver(false); setFinalScore(0);

        setTimeout(() => startDelivery(), 800);
    };

    return (
        <div className="game-wrapper">
            <div className="canvas-container">
                <canvas ref={canvasRef} className="game-canvas" />

                <Scoreboard
                    score={score}
                    wickets={wickets}
                    ballsLeft={ballsLeft}
                    playerName={playerName}
                />

                <div className="controls-hint">
                    <span>← / A &nbsp;Off Drive</span>
                    <span>↑ / W &nbsp;Straight</span>
                    <span>On Drive &nbsp;→ / D</span>
                </div>

                {gameOver && (
                    <GameOver
                        finalScore={finalScore}
                        playerName={playerName}
                        onRestart={handleRestart}
                    />
                )}
            </div>
        </div>
    );
}
