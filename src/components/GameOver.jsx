import './GameOver.css';

export default function GameOver({ finalScore, playerName, onRestart }) {
    const getRating = (score) => {
        if (score >= 40) return { label: 'Legend', emoji: '🏆', color: '#ffd700' };
        if (score >= 25) return { label: 'Champion', emoji: '🥇', color: '#00e5a0' };
        if (score >= 15) return { label: 'Decent', emoji: '🏏', color: '#3498db' };
        if (score >= 8) return { label: 'Rookie', emoji: '😅', color: '#f39c12' };
        return { label: 'Needs Training', emoji: '😬', color: '#ff4444' };
    };

    const rating = getRating(finalScore);

    return (
        <div className="gameover-overlay">
            <div className="gameover-card">
                <div className="gameover-icon">{rating.emoji}</div>
                <h1 className="gameover-title">Innings Over!</h1>
                <p className="gameover-player">{playerName}</p>

                <div className="gameover-score-wrap">
                    <span className="gameover-score-label">Final Score</span>
                    <span className="gameover-score-value">{finalScore}</span>
                    <span className="gameover-score-runs">runs</span>
                </div>

                <div className="gameover-rating" style={{ color: rating.color }}>
                    {rating.label}
                </div>

                <button className="gameover-btn" onClick={onRestart}>
                    <span>Play Again</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="23 4 23 10 17 10" />
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                    </svg>
                </button>
            </div>
        </div>
    );
}
