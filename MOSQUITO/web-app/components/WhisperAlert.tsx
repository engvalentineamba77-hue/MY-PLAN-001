'use client';

import { useState, useEffect } from 'react';

interface WhisperAlertProps {
  message: string;
  level: 'soft' | 'medium' | 'urgent';
  onRead?: () => void;
  autoHide?: boolean;
}

const WhisperAlert: React.FC<WhisperAlertProps> = ({ 
  message, 
  level, 
  onRead, 
  autoHide = false 
}) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (autoHide) {
      const timeout = setTimeout(() => {
        setVisible(false);
        if (onRead) onRead();
      }, 10000);
      return () => clearTimeout(timeout);
    }
  }, [autoHide, onRead]);

  if (!visible) return null;

  const levelStyles = {
    soft: {
      border: 'border-mosquito-gold',
      bg: 'bg-mosquito-gold/10',
      text: 'text-mosquito-gold',
      shadow: 'shadow-mosquito-gold/50',
      animation: 'animate-glow-soft animate-pulse-soft',
    },
    medium: {
      border: 'border-mosquito-earth',
      bg: 'bg-mosquito-earth/10',
      text: 'text-mosquito-earth',
      shadow: 'shadow-mosquito-earth/50',
      animation: 'animate-glow-medium animate-pulse-medium',
    },
    urgent: {
      border: 'border-mosquito-ember',
      bg: 'bg-mosquito-ember/10',
      text: 'text-mosquito-ember',
      shadow: 'shadow-mosquito-ember/50',
      animation: 'animate-glow-urgent animate-pulse-urgent',
    },
  };

  const styles = levelStyles[level];

  return (
    <div 
      className={`
        p-4 rounded-lg border ${styles.border} ${styles.bg} ${styles.text}
        ${styles.animation} shadow-lg ${styles.shadow}
        transition-all duration-300 backdrop-blur-sm
        max-w-md mx-auto mt-4
      `}
      onClick={onRead}
    >
      <div className="flex items-start gap-3">
        <div className="text-2xl">🦟</div>
        <div className="flex-1">
          <p className="text-sm font-medium opacity-90">{message}</p>
          <p className="text-xs mt-1 opacity-60">
            {level === 'soft' && 'Soft whisper'}
            {level === 'medium' && 'Medium alert'}
            {level === 'urgent' && '⚠️ Urgent pattern detected'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WhisperAlert;