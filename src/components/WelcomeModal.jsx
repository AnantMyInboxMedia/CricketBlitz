import { useState, useRef } from 'react';
import './WelcomeModal.css';

function generateOTP() {
    return String(Math.floor(100000 + Math.random() * 900000));
}

export default function WelcomeModal({ onVerified }) {
    const [step, setStep] = useState('phone'); // 'phone' | 'otp' | 'verifying'
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const storedOtp = useRef('');
    const otpInputsRef = useRef([]);

    const handleSendOtp = () => {
        if (phone.length < 10) {
            setError('Enter a valid 10-digit phone number');
            return;
        }
        setError('');
        const code = generateOTP();
        storedOtp.current = code;
        console.log(`%c🏏 Cricket OTP: ${code}`, 'color: #00e5a0; font-size: 20px; font-weight: bold;');
        setOtpSent(true);
        setStep('otp');
        setTimeout(() => otpInputsRef.current[0]?.focus(), 100);
    };

    const handleOtpChange = (index, value) => {
        if (!/^\d*$/.test(value)) return;
        const newOtp = [...otp];
        newOtp[index] = value.slice(-1);
        setOtp(newOtp);
        setError('');
        if (value && index < 5) {
            otpInputsRef.current[index + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            otpInputsRef.current[index - 1]?.focus();
        }
    };

    const handleVerify = () => {
        const entered = otp.join('');
        if (entered.length < 6) {
            setError('Enter the 6-digit OTP');
            return;
        }
        if (entered !== storedOtp.current) {
            setError('Incorrect OTP. Please try again.');
            setOtp(['', '', '', '', '', '']);
            otpInputsRef.current[0]?.focus();
            return;
        }
        setStep('verifying');
        setTimeout(() => {
            onVerified(name.trim() || 'Player');
        }, 900);
    };

    const handleResend = () => {
        const code = generateOTP();
        storedOtp.current = code;
        console.log(`%c🏏 New OTP: ${code}`, 'color: #00e5a0; font-size: 20px; font-weight: bold;');
        setOtp(['', '', '', '', '', '']);
        setError('OTP resent! Check the browser console.');
        otpInputsRef.current[0]?.focus();
    };

    return (
        <div className="modal-backdrop">
            {/* Animated background cricket elements */}
            <div className="modal-bg-deco">
                <div className="deco-ball deco-ball-1">🏏</div>
                <div className="deco-ball deco-ball-2">⚾</div>
                <div className="deco-ball deco-ball-3">🏟️</div>
            </div>

            <div className={`modal-card ${step === 'verifying' ? 'verifying' : ''}`}>
                <div className="modal-logo">🏏</div>
                <h1 className="modal-headline">Cricket Blitz</h1>
                <p className="modal-sub">The ultimate browser cricket experience</p>

                {step === 'phone' && (
                    <div className="modal-form" key="phone-form">
                        <div className="input-group">
                            <label>Your Name (optional)</label>
                            <input
                                id="player-name-input"
                                type="text"
                                placeholder="e.g. Virat"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                maxLength={20}
                            />
                        </div>
                        <div className="input-group">
                            <label>Phone Number</label>
                            <div className="phone-input-wrap">
                                <span className="phone-prefix">+91</span>
                                <input
                                    id="phone-input"
                                    type="tel"
                                    placeholder="10-digit number"
                                    value={phone}
                                    onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                                    maxLength={10}
                                    onKeyDown={e => e.key === 'Enter' && handleSendOtp()}
                                />
                            </div>
                        </div>
                        {error && <p className="modal-error">{error}</p>}
                        <button id="send-otp-btn" className="modal-btn" onClick={handleSendOtp}>
                            Send OTP
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                        </button>
                        <p className="modal-hint">OTP will appear in browser console (F12)</p>
                    </div>
                )}

                {step === 'otp' && (
                    <div className="modal-form" key="otp-form">
                        <p className="otp-sent-msg">OTP sent! Check your browser console (F12).</p>
                        <div className="otp-inputs">
                            {otp.map((digit, i) => (
                                <input
                                    key={i}
                                    id={`otp-input-${i}`}
                                    ref={el => otpInputsRef.current[i] = el}
                                    type="text"
                                    inputMode="numeric"
                                    className="otp-box"
                                    value={digit}
                                    onChange={e => handleOtpChange(i, e.target.value)}
                                    onKeyDown={e => handleOtpKeyDown(i, e)}
                                    maxLength={1}
                                />
                            ))}
                        </div>
                        {error && <p className="modal-error">{error}</p>}
                        <button id="verify-otp-btn" className="modal-btn" onClick={handleVerify}>
                            Verify & Play
                        </button>
                        <button className="modal-link-btn" onClick={handleResend}>
                            Resend OTP
                        </button>
                    </div>
                )}

                {step === 'verifying' && (
                    <div className="modal-form verifying-state">
                        <div className="spinner" />
                        <p>Verifying… Get Ready to bat!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
