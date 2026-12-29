import { useState, useEffect } from 'react';
import { soundEngine } from './audio';
import './App.css';

interface StoryNode {
  node_id: string;
  title: string;
  story_text: string;
  bg_key: string;
  bgm_key: string;
  choice_a_text: string;
  choice_a_next: string;
  choice_b_text: string;
  choice_b_next: string;
  is_ending: boolean;
}

interface SessionResponse {
  ID: string;
  player_name: string;
  current_node_id: string;
  status: 'PLAYING' | 'ENDED';
}

const API_BASE = 'http://localhost:4004/odata/v4/game';

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [node, setNode] = useState<StoryNode | null>(null);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);

  // 타자기 효과
  useEffect(() => {
    if (!node) return;
    soundEngine.playBgm(node.bgm_key);

    let index = 0;
    setDisplayedText('');
    setIsTyping(true);

    const timer = setInterval(() => {
      index++;
      setDisplayedText(node.story_text.slice(0, index));
      if (index >= node.story_text.length) {
        clearInterval(timer);
        setIsTyping(false);
      }
    }, 25);

    return () => clearInterval(timer);
  }, [node]);

  const fetchNode = async (nodeId: string) => {
    const res = await fetch(`${API_BASE}/StoryNodes('${nodeId}')`);
    const nodeData: StoryNode = await res.json();
    setNode(nodeData);
  };

  const startGame = async () => {
    setLoading(true);
    soundEngine.init();
    try {
      const res = await fetch(`${API_BASE}/GameSessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: 'SAP_Consultant' }),
      });
      const data: SessionResponse = await res.json();
      setSessionId(data.ID);
      await fetchNode(data.current_node_id);
    } finally {
      setLoading(false);
    }
  };

  const handleChoice = async (choice: 'A' | 'B') => {
    if (!sessionId || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/GameSessions(${sessionId})/GameService.selectChoice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ choice }),
      });
      const data: SessionResponse = await res.json();
      await fetchNode(data.current_node_id);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!sessionId || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/GameSessions(${sessionId})/GameService.resetSession`, {
        method: 'POST',
      });
      const data: SessionResponse = await res.json();
      await fetchNode(data.current_node_id);
    } finally {
      setLoading(false);
    }
  };

  const skipTyping = () => {
    if (isTyping && node) {
      setDisplayedText(node.story_text);
      setIsTyping(false);
    }
  };

  const handleToggleMute = () => {
    setMuted(soundEngine.toggleMute(node?.bgm_key));
  };

  if (!node) {
    return (
      <div className="screen bg-office_dark">
        <div className="title-card">
          <p className="subtitle">SAP CAP OData V4 Sound Novel</p>
          <h1>MIDNIGHT TRANSPORT</h1>
          <p className="desc">Friday, 23:40. One last TR before the weekend.</p>
          <button className="primary-btn" onClick={startGame} disabled={loading}>
            {loading ? 'Connecting to CAP...' : 'Start Overtime'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`screen bg-${node.bg_key}`} onClick={skipTyping}>
      <header className="top-bar">
        <span className="node-badge">NODE: {node.node_id}</span>
        <div className="controls">
          <button onClick={(e) => { e.stopPropagation(); handleToggleMute(); }}>
            {muted ? 'Unmute' : 'Mute'}
          </button>
          <button onClick={(e) => { e.stopPropagation(); handleReset(); }}>
            Reset
          </button>
        </div>
      </header>

      <main className="novel-container">
        <div className="text-box">
          <h2 className="scene-title">{node.title}</h2>
          <p className="story-text">{displayedText}</p>
        </div>

        {!isTyping && (
          <div className="choices">
            {!node.is_ending ? (
              <>
                <button
                  className="choice-btn"
                  onClick={(e) => { e.stopPropagation(); handleChoice('A'); }}
                  disabled={loading}
                >
                  A. {node.choice_a_text}
                </button>
                <button
                  className="choice-btn"
                  onClick={(e) => { e.stopPropagation(); handleChoice('B'); }}
                  disabled={loading}
                >
                  B. {node.choice_b_text}
                </button>
              </>
            ) : (
              <button
                className="primary-btn"
                onClick={(e) => { e.stopPropagation(); handleReset(); }}
              >
                Play Again (Reset Session)
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
