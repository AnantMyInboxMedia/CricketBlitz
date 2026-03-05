import { useState } from 'react';
import WelcomeModal from './components/WelcomeModal';
import CricketGame from './components/CricketGame';
import './App.css';

export default function App() {
    const [verified, setVerified] = useState(false);
    const [playerName, setPlayerName] = useState('Player');

    return (
        <div className="app">
            {!verified && (
                <WelcomeModal
                    onVerified={(name) => {
                        setPlayerName(name);
                        setVerified(true);
                    }}
                />
            )}
            {verified && <CricketGame playerName={playerName} />}
        </div>
    );
}
