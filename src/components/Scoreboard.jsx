import './Scoreboard.css';

export default function Scoreboard({ score, wickets, ballsLeft, playerName }) {
    const wicketDots = Array.from({ length: 3 }, (_, i) => i < wickets);
    const ballDots = Array.from({ length: 6 }, (_, i) => i >= ballsLeft);

    return (
        <div className="scoreboard">
            <div className="scoreboard-player">{playerName}</div>

            <div className="scoreboard-main">
                <div className="score-block">
                    <span className="score-value">{score}</span>
                    <span className="score-label">RUNS</span>
                </div>
                <div className="score-divider" />
                <div className="score-block">
                    <span className="score-value">{ballsLeft}</span>
                    <span className="score-label">BALLS LEFT</span>
                </div>
                <div className="score-divider" />
                <div className="score-block">
                    <div className="wicket-dots">
                        {wicketDots.map((isOut, i) => (
                            <div key={i} className={`wicket-dot ${isOut ? 'out' : ''}`} />
                        ))}
                    </div>
                    <span className="score-label">WICKETS</span>
                </div>
            </div>

            <div className="ball-tracker">
                {ballDots.map((played, i) => (
                    <div key={i} className={`ball-dot ${played ? 'played' : ''}`} />
                ))}
            </div>
        </div>
    );
}
