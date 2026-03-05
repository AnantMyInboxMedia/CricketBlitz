// entities.js – pure canvas draw functions (perspective view, improved visuals)

// ─── Field (perspective stadium view) ────────────────────────────────────────
export function drawField(ctx, W, H) {
    // Sky gradient – deep blue to lighter horizon
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.42);
    sky.addColorStop(0, '#0a1a45');
    sky.addColorStop(0.6, '#163070');
    sky.addColorStop(1, '#1e4788');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H * 0.42);

    // Stadium stands – sweeping arc behind the field
    ctx.fillStyle = '#1a2d52';
    ctx.beginPath();
    ctx.moveTo(0, H * 0.13);
    ctx.lineTo(W, H * 0.13);
    ctx.lineTo(W, H * 0.39);
    ctx.lineTo(0, H * 0.39);
    ctx.closePath();
    ctx.fill();

    // Stands gradient overlay
    const standsGrad = ctx.createLinearGradient(0, H * 0.13, 0, H * 0.39);
    standsGrad.addColorStop(0, 'rgba(10,26,69,0.5)');
    standsGrad.addColorStop(1, 'rgba(5,15,40,0.8)');
    ctx.fillStyle = standsGrad;
    ctx.fillRect(0, H * 0.13, W, H * 0.26);

    // Stadium roof line
    ctx.fillStyle = '#223366';
    ctx.fillRect(0, H * 0.12, W, H * 0.03);

    // Advertising boards
    const adColors = ['#cc0000', '#0044aa', '#ff6600', '#009900', '#cc0000', '#0044aa'];
    const adW = W / adColors.length;
    for (let i = 0; i < adColors.length; i++) {
        ctx.fillStyle = adColors[i];
        ctx.fillRect(i * adW + 2, H * 0.36, adW - 4, H * 0.025);
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.font = `bold ${W * 0.012}px Outfit, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('npower', i * adW + adW / 2, H * 0.373);
    }

    // Outer field – perspective trapezoid (wide at bottom, narrow at top)
    const fieldGrad = ctx.createLinearGradient(0, H * 0.38, 0, H);
    fieldGrad.addColorStop(0, '#2a6e35');
    fieldGrad.addColorStop(0.3, '#2d7a3a');
    fieldGrad.addColorStop(0.6, '#236130');
    fieldGrad.addColorStop(1, '#1a4d24');
    ctx.fillStyle = fieldGrad;
    ctx.beginPath();
    ctx.moveTo(-20, H);
    ctx.lineTo(W + 20, H);
    ctx.lineTo(W * 0.85, H * 0.38);
    ctx.lineTo(W * 0.15, H * 0.38);
    ctx.closePath();
    ctx.fill();

    // Alternating mown stripes on field
    for (let i = 0; i < 8; i++) {
        const t0 = i / 8;
        const t1 = (i + 1) / 8;
        const y0 = H * 0.38 + (H * 0.62) * t0;
        const y1 = H * 0.38 + (H * 0.62) * t1;
        const xL0 = W * 0.15 + (W * -0.15) * t0;
        const xR0 = W * 0.85 + (W * 0.15) * t0;
        const xL1 = W * 0.15 + (W * -0.15) * t1;
        const xR1 = W * 0.85 + (W * 0.15) * t1;
        if (i % 2 === 0) {
            ctx.fillStyle = 'rgba(0,0,0,0.05)';
            ctx.beginPath();
            ctx.moveTo(xL0, y0);
            ctx.lineTo(xR0, y0);
            ctx.lineTo(xR1, y1);
            ctx.lineTo(xL1, y1);
            ctx.closePath();
            ctx.fill();
        }
    }

    // Infield circle (perspective ellipse)
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.65, W * 0.35, H * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // ── Pitch (perspective trapezoid) ──────────────────────────────────────────
    // Pitch top (far end, narrow) – near bowler
    const pitchTopW = W * 0.07;
    const pitchBotW = W * 0.16;
    const pitchTopX = W * 0.5 - pitchTopW / 2;
    const pitchBotX = W * 0.5 - pitchBotW / 2;
    const pitchTopY = H * 0.40;
    const pitchBotY = H * 0.93;

    const pitchGrad = ctx.createLinearGradient(0, pitchTopY, 0, pitchBotY);
    pitchGrad.addColorStop(0, '#c0954a');
    pitchGrad.addColorStop(0.5, '#c8a055');
    pitchGrad.addColorStop(1, '#d4a85c');
    ctx.fillStyle = pitchGrad;
    ctx.beginPath();
    ctx.moveTo(pitchTopX, pitchTopY);
    ctx.lineTo(pitchTopX + pitchTopW, pitchTopY);
    ctx.lineTo(pitchBotX + pitchBotW, pitchBotY);
    ctx.lineTo(pitchBotX, pitchBotY);
    ctx.closePath();
    ctx.fill();

    // Pitch longitudinal lines
    ctx.strokeStyle = 'rgba(150,110,60,0.3)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
        const t = i / 4;
        const xt = pitchTopX + pitchTopW * t;
        const xb = pitchBotX + pitchBotW * t;
        ctx.beginPath();
        ctx.moveTo(xt, pitchTopY);
        ctx.lineTo(xb, pitchBotY);
        ctx.stroke();
    }

    // Batting crease – two white lines (front + back)
    // Back crease (behind batsman)
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    const bcY = H * 0.79;
    const bcHalfW = lerpPitchW(pitchTopX, pitchTopW, pitchBotX, pitchBotW, pitchTopY, pitchBotY, bcY) / 2 + 12;
    ctx.beginPath();
    ctx.moveTo(W / 2 - bcHalfW, bcY);
    ctx.lineTo(W / 2 + bcHalfW, bcY);
    ctx.stroke();

    // Popping crease (where batsman stands)
    const pcY = H * 0.83;
    const pcHalfW = lerpPitchW(pitchTopX, pitchTopW, pitchBotX, pitchBotW, pitchTopY, pitchBotY, pcY) / 2 + 14;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - pcHalfW, pcY);
    ctx.lineTo(W / 2 + pcHalfW, pcY);
    ctx.stroke();

    // Bowling crease (near bowler)
    const bowlerCreaseY = H * 0.455;
    const bcrHalfW = lerpPitchW(pitchTopX, pitchTopW, pitchBotX, pitchBotW, pitchTopY, pitchBotY, bowlerCreaseY) / 2 + 8;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(W / 2 - bcrHalfW, bowlerCreaseY);
    ctx.lineTo(W / 2 + bcrHalfW, bowlerCreaseY);
    ctx.stroke();

    // Boundary rope
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.68, W * 0.46, H * 0.28, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Fielders in distance
    drawFielders(ctx, W, H);
}

function lerpPitchW(topX, topW, botX, botW, topY, botY, y) {
    const t = (y - topY) / (botY - topY);
    return topW + (botW - topW) * t;
}

function drawFielders(ctx, W, H) {
    const positions = [
        [0.22, 0.52], [0.78, 0.50], [0.35, 0.46], [0.65, 0.47],
        [0.50, 0.40], [0.12, 0.60], [0.88, 0.60]
    ];

    positions.forEach(([fx, fy]) => {
        const x = W * fx;
        const y = H * fy;
        const scale = 0.5 + (fy - 0.44) * .8;

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath();
        ctx.ellipse(0, 26, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs (whites)
        ctx.strokeStyle = '#f0f0f0';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-5, 10);
        ctx.lineTo(-8, 26);
        ctx.moveTo(5, 10);
        ctx.lineTo(8, 26);
        ctx.stroke();

        // Body (navy jersey)
        ctx.fillStyle = '#0d47a1';
        ctx.beginPath();
        ctx.roundRect(-12, -8, 24, 18, 5);
        ctx.fill();

        // Number on jersey (fielder numbers)
        ctx.fillStyle = 'rgba(255,255,255,0.6)';
        ctx.font = 'bold 8px Outfit';
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.floor(Math.random() * 9) + 1}`, 0, 6);

        // Both arms ready for fielding
        ctx.strokeStyle = '#f5cba7';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(-16, -8);
        ctx.moveTo(10, 0);
        ctx.lineTo(16, -8);
        ctx.stroke();

        // Head
        ctx.fillStyle = '#f5cba7';
        ctx.beginPath();
        ctx.arc(0, -16, 11, 0, Math.PI * 2);
        ctx.fill();

        // Helmet
        ctx.fillStyle = '#0d47a1';
        ctx.beginPath();
        ctx.arc(0, -20, 13, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-13, -23, 26, 6);
        // Brim
        ctx.fillRect(-16, -17, 32, 3);

        ctx.restore();
    });
}

// ─── Crowd ────────────────────────────────────────────────────────────────────
const CROWD_COLORS = ['#e74c3c', '#3498db', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#fff', '#e91e63'];

export function drawCrowd(ctx, W, H, frame, cheering) {
    const rows = 4;
    const startY = H * 0.145;
    const rowH = H * 0.048;
    const personW = 12;

    for (let r = 0; r < rows; r++) {
        const y = startY + r * rowH;
        const count = Math.floor(W / personW) + 1;
        for (let i = 0; i < count; i++) {
            const x = i * personW - 6;
            const wobble = cheering
                ? Math.sin(frame * 0.25 + i * 0.6 + r * 0.9) * 6
                : Math.sin(frame * 0.04 + i * 1.1 + r * 0.8) * 1.2;
            const color = CROWD_COLORS[(i * 3 + r * 7) % CROWD_COLORS.length];
            const scale = 0.7 + r * 0.08;

            ctx.fillStyle = color;
            ctx.fillRect(x + 1, y + wobble + 5 * scale, 9 * scale, 9 * scale);

            ctx.fillStyle = ['#f5cba7', '#d4956a', '#7d4523', '#f5e6d3'][(i + r * 2) % 4];
            ctx.beginPath();
            ctx.arc(x + 5 * scale, y + wobble + 3 * scale, 4 * scale, 0, Math.PI * 2);
            ctx.fill();

            if (cheering) {
                ctx.strokeStyle = color;
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                const ax = Math.sin(frame * 0.2 + i) * 10;
                ctx.moveTo(x + 2 * scale, y + wobble + 6 * scale);
                ctx.lineTo(x - 4 + ax * 0.3, y + wobble - 2 * scale);
                ctx.moveTo(x + 8 * scale, y + wobble + 6 * scale);
                ctx.lineTo(x + 14 - ax * 0.3, y + wobble - 2 * scale);
                ctx.stroke();
            }
        }
    }
}

// ─── Bowler ───────────────────────────────────────────────────────────────────
export function drawBowler(ctx, W, H, phase, frame) {
    // In perspective, bowler is smaller (farther away)
    const cx = W * 0.5;
    const cy = H * 0.46;
    const scale = 0.65;

    let legOffset = 0;
    let armAngle = -0.4;
    if (phase === 'bowling') {
        legOffset = Math.sin(frame * 0.35) * 10;
        armAngle = (-Math.PI / 2) + Math.sin(frame * 0.35) * 0.9;
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs (whites)
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, 10);
    ctx.lineTo(-8, 26 + legOffset);
    ctx.moveTo(5, 10);
    ctx.lineTo(8, 26 - legOffset);
    ctx.stroke();

    // Body (navy jersey)
    ctx.fillStyle = '#0d47a1';
    ctx.beginPath();
    ctx.roundRect(-12, -8, 24, 18, 5);
    ctx.fill();

    // Number on jersey
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = 'bold 8px Outfit';
    ctx.textAlign = 'center';
    ctx.fillText('7', 0, 6);

    // Bowling arm
    ctx.strokeStyle = '#f5cba7';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    if (phase === 'bowling') {
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(10 + Math.cos(armAngle) * 22, Math.sin(armAngle) * 22);
        ctx.stroke();
    } else {
        ctx.beginPath();
        ctx.moveTo(10, 0); ctx.lineTo(18, 12);
        ctx.moveTo(-10, 0); ctx.lineTo(-16, 12);
        ctx.stroke();
    }

    // Head
    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, -16, 11, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.fillStyle = '#0d47a1';
    ctx.beginPath();
    ctx.arc(0, -20, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -23, 26, 6);
    // Brim
    ctx.fillRect(-16, -17, 32, 3);

    ctx.restore();
}

// ─── Batsman ─────────────────────────────────────────────────────────────────
// Batsman stands IN FRONT of wickets, in full cricket batting stance
// swing: 'idle' | 'left' | 'right' | 'straight'  — snaps instantly on keypress
export function drawBatsman(ctx, W, H, swing, swingFrame, frame, isOut) {
    const cx = W * 0.47;
    const cy = H * 0.71;
    const hasSwung = swing !== 'idle' && !isOut;

    ctx.save();
    ctx.translate(cx, cy);

    // ── Shadow ────────────────────────────────────────────────────────────────
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(2, 26, hasSwung ? 24 : 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // ── Legs / cricket pads ───────────────────────────────────────────────────
    // Slightly bent stance — left leg forward
    ctx.fillStyle = '#e8eaf0';
    // Left pad (front leg, slightly forward)
    ctx.beginPath();
    ctx.roundRect(-16, 6, 13, 22, 3);
    ctx.fill();
    // Right pad (back leg)
    ctx.beginPath();
    ctx.roundRect(3, 8, 13, 20, 3);
    ctx.fill();

    // Pad straps
    ctx.strokeStyle = '#9aa0be';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-16, 13); ctx.lineTo(-3, 13);
    ctx.moveTo(3, 13); ctx.lineTo(16, 13);
    ctx.moveTo(-16, 20); ctx.lineTo(-3, 20);
    ctx.moveTo(3, 20); ctx.lineTo(16, 20);
    ctx.stroke();

    // ── Shoes ─────────────────────────────────────────────────────────────────
    ctx.fillStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.roundRect(-18, 26, 15, 6, 2); // left shoe (slightly forward)
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(3, 27, 14, 5, 2);   // right shoe
    ctx.fill();

    // ── Body — slightly crouched forward (batsman ready stance) ──────────────
    ctx.fillStyle = '#dde8cc';
    ctx.save();
    ctx.translate(0, 0);
    ctx.rotate(0.07); // slight forward lean
    ctx.beginPath();
    ctx.roundRect(-13, -14, 26, 22, 5);
    ctx.fill();
    // Jersey centre stripe
    ctx.strokeStyle = '#b8cc99';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.restore();

    // ── Bat arm ───────────────────────────────────────────────────────────────
    // IDLE STANCE: both hands grip bat handle at hip, bat face pointing straight DOWN
    // SWING: bat snaps to swing direction instantly

    let batAngle; // angle of the arm relative to body
    if (!hasSwung) {
        // Ready stance: arm angled down toward ground, bat resting near crease
        batAngle = Math.PI / 2 + 0.15; // pointing downward (roughly 6 o'clock + tiny lean)
    } else {
        // Instant snap to full swing position
        if (swing === 'left') batAngle = -Math.PI / 2.2; // hard sweep to left
        else if (swing === 'right') batAngle = Math.PI / 3.2; // drive to right
        else batAngle = -Math.PI / 1.7; // vertical straight drive
    }

    // Arm from shoulder to wrist
    const armLen = 20;
    const shoulderX = 10, shoulderY = -4;
    const wristX = shoulderX + Math.cos(batAngle) * armLen;
    const wristY = shoulderY + Math.sin(batAngle) * armLen;

    // Second arm (left arm) gripping bat mid-handle in idle stance
    if (!hasSwung) {
        ctx.strokeStyle = '#f5cba7';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-8, 0); // left shoulder
        ctx.lineTo(wristX - 4, wristY + 5); // meets at handle
        ctx.stroke();
    }

    // Main (right) arm
    ctx.strokeStyle = '#f5cba7';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    // Red glove on wrist
    ctx.fillStyle = '#cc2200';
    ctx.beginPath();
    ctx.roundRect(wristX - 5, wristY - 4, 10, 9, 3);
    ctx.fill();

    // ── Bat ───────────────────────────────────────────────────────────────────
    ctx.save();
    ctx.translate(wristX, wristY);
    ctx.rotate(batAngle + Math.PI / 2);

    // Handle
    ctx.strokeStyle = '#5a2d00';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 10);
    ctx.stroke();

    // Bat face (willow)
    const bw = 15, bh = 36;
    const bfGrad = ctx.createLinearGradient(-bw / 2, 0, bw / 2, 0);
    bfGrad.addColorStop(0, '#b8841e');
    bfGrad.addColorStop(0.3, '#d4a030');
    bfGrad.addColorStop(0.7, '#c89426');
    bfGrad.addColorStop(1, '#a07018');
    ctx.fillStyle = bfGrad;
    ctx.beginPath();
    ctx.roundRect(-bw / 2, 2, bw, bh, 3);
    ctx.fill();

    // Ridge
    ctx.fillStyle = '#b08820';
    ctx.fillRect(-bw / 2, 2, bw, 4);
    ctx.fillRect(-bw / 2, bh - 6, bw, 4);

    // Edge highlight
    ctx.fillStyle = 'rgba(255,230,120,0.45)';
    ctx.fillRect(-bw / 2, 2, 4, bh);

    ctx.restore();

    // ── Head ──────────────────────────────────────────────────────────────────
    // Head tilts slightly toward bowler (watching the ball)
    ctx.save();
    ctx.translate(0, -22);
    ctx.rotate(-0.1); // tilt head to watch ball

    ctx.fillStyle = '#f5cba7';
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.fillStyle = '#0d47a1';
    ctx.beginPath();
    ctx.arc(0, -4, 13, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -7, 26, 7);

    // Helmet peak/brim
    ctx.fillStyle = '#0a3a8a';
    ctx.beginPath();
    ctx.roundRect(-15, -1, 10, 3, 1);
    ctx.fill();

    // Grill (face guard)
    ctx.strokeStyle = '#1a5fd4';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(9, -2);
    ctx.quadraticCurveTo(17, 2, 13, 8);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(11, -5);
    ctx.quadraticCurveTo(19, -1, 17, 6);
    ctx.stroke();

    ctx.restore();

    ctx.restore();
}

// ─── Ball ─────────────────────────────────────────────────────────────────────
export function drawBall(ctx, ball) {
    if (!ball.active) return;

    // Perspective scale: smaller when far (low y = far), bigger when close (high y)
    // Ball travels from ~H*0.46 down to ~H*0.84
    const scale = ball.perspScale || 1.0;

    const r = 7 * scale;

    // Pitch shadow (directly below ball)
    const shadowScaleX = scale * 1.4;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(ball.x, ball.y + r + 2, r * shadowScaleX, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glow
    const glow = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, r * 2.5);
    glow.addColorStop(0, 'rgba(220,60,60,0.5)');
    glow.addColorStop(1, 'rgba(220,60,60,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Ball body with sheen
    const ballGrad = ctx.createRadialGradient(ball.x - r * 0.3, ball.y - r * 0.3, r * 0.1, ball.x, ball.y, r);
    ballGrad.addColorStop(0, '#ff6060');
    ballGrad.addColorStop(0.5, '#cc1111');
    ballGrad.addColorStop(1, '#7a0000');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Seam
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = scale;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r * 0.72, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, r * 0.72, Math.PI + 0.2, -0.2);
    ctx.stroke();

    // Highlight
    ctx.fillStyle = 'rgba(255,200,200,0.4)';
    ctx.beginPath();
    ctx.ellipse(ball.x - r * 0.3, ball.y - r * 0.3, r * 0.3, r * 0.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
}

// ─── Wickets (in perspective, between bowler and batsman) ─────────────────────
export function drawWickets(ctx, W, H, scattered, frame, bowler) {
    // Wickets are at batting crease – batsman stands IN FRONT at H*0.84
    // Wickets drawn at H*0.79 (popping crease area)

    const cx = W * 0.5;
    const stumpY_bot = H * 0.81;
    const stumpH = H * 0.065; // height of stumps
    const stumpSpacing = W * 0.023;

    ctx.lineCap = 'round';

    for (let i = -1; i <= 1; i++) {
        let topX = cx + i * stumpSpacing;
        let botX = cx + i * stumpSpacing;
        let topY = stumpY_bot - stumpH;
        let botY = stumpY_bot;

        if (scattered) {
            const flyFrame = Math.min(frame, 30);
            topX += flyFrame * i * 1.8;
            topY -= flyFrame * 1.5;
            botX += flyFrame * i * 0.5;
        }

        // Stump shadow
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(botX + 2, botY + 1);
        ctx.lineTo(topX + 2, topY + 1);
        ctx.stroke();

        // Stump
        ctx.strokeStyle = '#d4a050';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(botX, botY);
        ctx.lineTo(topX, topY);
        ctx.stroke();

        // Stump top groove
        ctx.strokeStyle = '#b8852a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(topX - 3, topY + 3);
        ctx.lineTo(topX + 3, topY + 3);
        ctx.stroke();
    }

    // Bails (only when not scattered)
    if (!scattered) {
        ctx.fillStyle = '#c8952a';
        ctx.strokeStyle = '#a07020';
        ctx.lineWidth = 1;
        // Left bail
        ctx.beginPath();
        ctx.roundRect(cx - stumpSpacing - 2, stumpY_bot - stumpH - 4, stumpSpacing + 4, 5, 2);
        ctx.fill();
        ctx.stroke();
        // Right bail
        ctx.beginPath();
        ctx.roundRect(cx - 2, stumpY_bot - stumpH - 4, stumpSpacing + 4, 5, 2);
        ctx.fill();
        ctx.stroke();
    }
}

// ─── Outcome Flash ────────────────────────────────────────────────────────────
export function drawOutcomeFlash(ctx, W, H, label, alpha) {
    if (!label || alpha <= 0) return;

    const a = Math.min(alpha, 1);
    ctx.save();
    ctx.globalAlpha = a;

    // Pill background
    const isSpecial = label.includes('SIX') || label.includes('FOUR');
    const isBad = label.includes('BOWLED') || label.includes('Wicket') || label.includes('Early') || label.includes('Too');
    const bgColor = isSpecial ? 'rgba(0,0,0,0.6)' : isBad ? 'rgba(80,0,0,0.6)' : 'rgba(0,0,0,0.5)';

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(W / 2 - 160, H * 0.52 - 32, 320, 64, 18);
    ctx.fill();

    // Border
    const borderColor = isSpecial ? '#ffd700' : isBad ? '#ff4444' : 'rgba(255,255,255,0.2)';
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Text
    ctx.fillStyle = isSpecial ? '#ffd700' : isBad ? '#ff6b6b' : '#ffffff';
    ctx.font = `bold ${isSpecial ? 36 : 28}px Outfit, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, W / 2, H * 0.52);

    ctx.restore();
}

// ─── Boundary Celebration ─────────────────────────────────────────────────────
export function drawBoundaryEffect(ctx, W, H, type, frame) {
    const maxFrame = 90;
    const progress = frame / maxFrame;
    if (progress >= 1) return;

    ctx.save();

    // Shockwave rings
    for (let ring = 0; ring < 3; ring++) {
        const ringProgress = Math.max(0, progress - ring * 0.1);
        const ringAlpha = Math.max(0, 1 - ringProgress * 1.5);
        const ringRadius = ringProgress * W * 0.6;
        ctx.globalAlpha = ringAlpha * 0.3;
        ctx.strokeStyle = type === 6 ? '#ffd700' : '#00e5a0';
        ctx.lineWidth = 6 - ring * 1.5;
        ctx.beginPath();
        ctx.ellipse(W / 2, H * 0.62, ringRadius, ringRadius * 0.4, 0, 0, Math.PI * 2);
        ctx.stroke();
    }

    // Confetti particles
    const colors = ['#ffd700', '#ff6b35', '#00e5a0', '#ffffff', '#ff69b4', '#3498db'];
    ctx.globalAlpha = Math.max(0, 1 - frame / 60);
    for (let i = 0; i < 50; i++) {
        const angle = (i / 50) * Math.PI * 2;
        const speed = 1.5 + (i % 5) * 0.8;
        const x = W / 2 + Math.cos(angle) * frame * speed * 3;
        const y = H * 0.55 + Math.sin(angle) * frame * speed * 1.5 + frame * frame * 0.04;
        const size = 4 + (i % 3) * 2;
        ctx.fillStyle = colors[i % colors.length];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(frame * 0.1 + i);
        ctx.fillRect(-size / 2, -size / 2, size, size);
        ctx.restore();
    }

    // Central text
    ctx.globalAlpha = Math.max(0, 1 - frame / 35);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = 64 + frame * 1.5;
    ctx.font = `bold ${fontSize}px Outfit, sans-serif`;

    // Glow effect
    ctx.shadowColor = type === 6 ? '#ffd700' : '#00e5a0';
    ctx.shadowBlur = 30;
    ctx.fillStyle = type === 6 ? '#ffd700' : '#00e5a0';
    ctx.fillText(type === 6 ? 'SIX!' : 'FOUR!', W / 2, H * 0.48);
    ctx.shadowBlur = 0;

    ctx.restore();
}

// ─── Hit Trail (visual ball trail after hit) ─────────────────────────────────
export function drawHitTrail(ctx, trail) {
    if (!trail || trail.length < 2) return;
    for (let i = 1; i < trail.length; i++) {
        const alpha = (i / trail.length) * 0.5;
        const r = 3 * (i / trail.length);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ff4444';
        ctx.beginPath();
        ctx.arc(trail[i].x, trail[i].y, r, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}

// ─── Post-Hit Ball (travels to boundary or crowd after hit) ──────────────────
export function drawHitBall(ctx, hitBall) {
    if (!hitBall || !hitBall.active) return;

    const r = 7 * (hitBall.perspScale || 1.0);
    const isSix = hitBall.type === 6;

    // Trail
    if (hitBall.trail && hitBall.trail.length > 1) {
        for (let i = 1; i < hitBall.trail.length; i++) {
            const alpha = (i / hitBall.trail.length) * 0.45;
            const tr = r * 0.55 * (i / hitBall.trail.length);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = isSix ? '#ffe066' : '#ff8844';
            ctx.beginPath();
            ctx.arc(hitBall.trail[i].x, hitBall.trail[i].y, tr, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    // Glow halo
    const glowInner = isSix ? 'rgba(255,215,0,0.55)' : 'rgba(255,120,30,0.45)';
    const glowOuter = isSix ? 'rgba(255,215,0,0)' : 'rgba(255,120,30,0)';
    const glow = ctx.createRadialGradient(hitBall.x, hitBall.y, 0, hitBall.x, hitBall.y, r * 3.5);
    glow.addColorStop(0, glowInner);
    glow.addColorStop(1, glowOuter);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(hitBall.x, hitBall.y, r * 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Ball body
    const ballGrad = ctx.createRadialGradient(
        hitBall.x - r * 0.3, hitBall.y - r * 0.3, r * 0.1,
        hitBall.x, hitBall.y, r
    );
    ballGrad.addColorStop(0, '#ff6060');
    ballGrad.addColorStop(0.5, '#cc1111');
    ballGrad.addColorStop(1, '#7a0000');
    ctx.fillStyle = ballGrad;
    ctx.beginPath();
    ctx.arc(hitBall.x, hitBall.y, r, 0, Math.PI * 2);
    ctx.fill();

    // Seam
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(hitBall.x, hitBall.y, r * 0.72, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hitBall.x, hitBall.y, r * 0.72, Math.PI + 0.2, -0.2);
    ctx.stroke();

    // Highlight
    ctx.fillStyle = 'rgba(255,200,200,0.4)';
    ctx.beginPath();
    ctx.ellipse(hitBall.x - r * 0.3, hitBall.y - r * 0.3, r * 0.25, r * 0.18, -0.5, 0, Math.PI * 2);
    ctx.fill();
}
