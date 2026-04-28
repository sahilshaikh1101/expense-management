import { useState, useEffect, useRef } from 'react';
import { Brain, Loader } from 'lucide-react';
import './AIExplanationPanel.css';

export default function AIExplanationPanel({ explanation, loading, shipment }) {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const textRef = useRef('');
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!explanation?.explanation) {
      setDisplayText('');
      setIsTyping(false);
      return;
    }

    const fullText = explanation.explanation;
    if (fullText === textRef.current) return;
    textRef.current = fullText;

    setDisplayText('');
    setIsTyping(true);

    let i = 0;
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      i++;
      setDisplayText(fullText.slice(0, i));
      if (i >= fullText.length) {
        clearInterval(intervalRef.current);
        setIsTyping(false);
      }
    }, 12);

    return () => clearInterval(intervalRef.current);
  }, [explanation]);

  if (!shipment) {
    return (
      <div className="ai-panel glass-card">
        <div className="section-title">
          <div className="icon"><Brain size={14} /></div>
          AI Analysis
        </div>
        <div className="empty-state">
          <Brain size={28} className="empty-icon" />
          <p>Select a shipment to view AI analysis</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ai-panel glass-card">
      <div className="section-title">
        <div className="icon"><Brain size={14} /></div>
        AI Analysis
        {explanation && (
          <span className={`badge badge-${explanation.risk_level === 'HIGH' ? 'red' : explanation.risk_level === 'MEDIUM' ? 'yellow' : 'green'}`}>
            {explanation.risk_level}
          </span>
        )}
      </div>

      {loading ? (
        <div className="ai-loading">
          <div className="ai-thinking">
            <Loader size={14} className="spin-icon" />
            <span>Analyzing shipment data...</span>
          </div>
          <div className="thinking-dots">
            <span /><span /><span />
          </div>
        </div>
      ) : (
        <div className="ai-content">
          <div className="ai-shipment-tag">
            {shipment.tracking_id} | {shipment.origin_name} to {shipment.destination_name}
          </div>
          <div className="ai-text">
            {displayText}
            {isTyping && <span className="typewriter-cursor" />}
          </div>
          {explanation?.factors && (
            <div className="ai-factors">
              <div className="factor-item">
                <span className="factor-label">Active Alerts</span>
                <span className="factor-value">{explanation.factors.active_alerts}</span>
              </div>
              <div className="factor-item">
                <span className="factor-label">Risk Zones</span>
                <span className="factor-value">{explanation.factors.risk_zones}</span>
              </div>
              <div className="factor-item">
                <span className="factor-label">Progress</span>
                <span className="factor-value">{explanation.factors.progress}%</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
