import { useState, useEffect } from 'react';
import { soundEngine } from './audio';
import { SceneBackground } from './SceneBackground';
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

interface EndingStat {
  ending_id: string;
  reach_count: number;
}

const API_BASE = import.meta.env.DEV
  ? 'http://localhost:4004/odata/v4/game'
  : '/odata/v4/game';

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [node, setNode] = useState<StoryNode | null>(null);
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [muted, setMuted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [endingStats, setEndingStats] = useState<EndingStat[]>([]);

  const fetchEndingStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/EndingStats`);
      const data = await res.json();
      setEndingStats(data.value || []);
    } catch {
      // 백엔드 연결 전 무시
    }
  };

  useEffect(() => {
    fetchEndingStats();
  }, []);

  // 타자기 효과 + 효과음
  useEffect(() => {
    if (!node) return;
    soundEngine.playBgm(node.bgm_key);
    if (node.bgm_key === 'glitch') {
      soundEngine.playAlert();
    }

    let index = 0;
    setDisplayedText('');
    setIsTyping(true);

    const timer = setInterval(() => {
      index++;
      setDisplayedText(node.story_text.slice(0, index));
      if (index % 2 === 0 && node.story_text[index - 1] !== ' ') {
        soundEngine.playTick();
      }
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
    soundEngine.playClick();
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

  const handleBackToTitle = () => {
    soundEngine.stopBgm();
    setNode(null);
    setSessionId(null);
    fetchEndingStats();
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
        <SceneBackground bgKey="office_dark" bgmKey="ambient_hum" />
        <div className="title-card">
          <p className="subtitle">SAP CAP OData V4 Sound Novel</p>
          <h1>MIDNIGHT TRANSPORT</h1>
          <p className="desc">Friday, 23:40. One last TR before the weekend.</p>
          <p className="ending-counter">
            Endings Unlocked: {endingStats.length} / 3
            {endingStats.length > 0 && (
              <span className="ending-tags">
                {' '}({endingStats.map((e) => e.ending_id).join(', ')})
              </span>
            )}
          </p>
          <button className="primary-btn" onClick={startGame} disabled={loading}>
            {loading ? 'Connecting to CAP...' : 'Start Overtime'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`screen bg-${node.bg_key} ${node.bgm_key === 'glitch' ? 'glitch-active' : ''}`}
      onClick={skipTyping}
    >
   <SceneBackground bgKey={node.bg_key} bgmKey={node.bgm_key} />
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
              <div className="ending-actions">
                <button
                  className="primary-btn"
                  onClick={(e) => { e.stopPropagation(); handleBackToTitle(); }}
                >
                  Save &amp; Back to Title
                </button>
                <button
                  className="choice-btn"
                  onClick={(e) => { e.stopPropagation(); handleReset(); }}
                >
                  Retry This Session (Reset)
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
