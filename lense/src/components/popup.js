import React, { useState, useEffect } from "react";

function Serve({ onClose }) {
  const [showPomodoro, setShowPomodoro] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutes in seconds
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    let timer;
    if (isRunning && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer); // cleanup
  }, [isRunning, timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);
  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(25 * 60);
  };

  return (
    <div className="share-modal-overlay">
      <div className="share-modal">
        <h3>Tell us what you need?</h3>

        <button
          className="friend-button"
          onClick={() =>
            window.open("https://lenseforlearning.vercel.app", "_blank")
          }
        >
          Study with a friend
        </button>

        <button className="pomodoro-button" onClick={() => setShowPomodoro(true)}>
          Pomodoro
        </button>


        {showPomodoro && (
          <div className="pomodoro-timer">
            <h4>You get a 5 minute break after these 25 minutes are over. Repeat this as many times as you need!</h4>
            <p style={{ fontSize: "2rem", fontWeight: "bold" }}>{formatTime(timeLeft)}</p>
            <div className="pomodoro-controls">
              {!isRunning ? (
                <button onClick={handleStart}>Start</button>
              ) : (
                <button onClick={handlePause}>Pause</button>
              )}
              <button onClick={handleReset}>Reset</button>
              <button className="close-timer" onClick={() => setShowPomodoro(false)}>Close Timer</button>
            </div>
          </div>
        )}

        <button className="close-button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

export default Serve;
