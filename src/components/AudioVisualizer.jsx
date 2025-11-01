// ========================================
// components/AudioVisualizer.jsx - VISUALISATION AUDIO RÉELLE
// ========================================
import React, { useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import audioManager from '../utils/audioManager';

const AudioVisualizer = ({ isPlaying }) => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    if (isPlaying && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      const draw = () => {
        const frequencyData = audioManager.getFrequencyData();
        
        if (frequencyData) {
          const width = canvas.width;
          const height = canvas.height;
          const barWidth = width / frequencyData.length * 2.5;
          
          ctx.clearRect(0, 0, width, height);
          
          let x = 0;
          for (let i = 0; i < frequencyData.length; i++) {
            const barHeight = (frequencyData[i] / 255) * height * 0.8;
            
            // Gradient color
            const hue = (i / frequencyData.length) * 360;
            ctx.fillStyle = `hsl(${hue}, 80%, 60%)`;
            
            ctx.fillRect(x, height - barHeight, barWidth, barHeight);
            x += barWidth + 1;
          }
        }
        
        animationRef.current = requestAnimationFrame(draw);
      };
      
      draw();
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  if (!isPlaying) return null;

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={100}
      className="w-full rounded-lg bg-gradient-to-r from-blue-900 to-purple-900"
    />
  );
};

AudioVisualizer.propTypes = {
  isPlaying: PropTypes.bool.isRequired
};

export default AudioVisualizer;
