/**
 * Composant ControlPanel - Panneau de contrôle de l'application
 */

import React from 'react';
import { Algorithm } from '../types/Api';
import { Legend } from './Legend';

/**
 * Props du composant ControlPanel
 */
interface ControlPanelProps {
  selectedAlgorithm: Algorithm;
  onAlgorithmChange: (algorithm: Algorithm) => void;
  onStartVisualization: () => void;
  onGenerateWalls: () => void;
  isRunning: boolean;
  stats: {
    nodesVisited: number;
    pathLength: number;
    executionTime: number;
  } | null;
}

/**
 * Composant ControlPanel
 * Gère les contrôles et les informations de l'application
 */
export const ControlPanel: React.FC<ControlPanelProps> = ({
  selectedAlgorithm,
  onAlgorithmChange,
  onStartVisualization,
  onGenerateWalls,
  isRunning,
  stats
}) => {
  const handleAlgorithmChange = (event: React.ChangeEvent<HTMLSelectElement>): void => {
    onAlgorithmChange(event.target.value as Algorithm);
  };

  return (
    <div className="control-panel">
      {/* Section Algorithm */}
      <div className="control-section">
        <h3>Select Algorithm</h3>
        <select
          value={selectedAlgorithm}
          onChange={handleAlgorithmChange}
          disabled={isRunning}
          className="algorithm-select"
        >
          <option value={Algorithm.DIJKSTRA}>Dijkstra</option>
          <option value={Algorithm.ASTAR}>A*</option>
        </select>
      </div>

      {/* Section Actions */}
      <div className="control-section">
        <h3>Actions</h3>
        <button
          onClick={onStartVisualization}
          disabled={isRunning}
          className="btn btn-primary"
        >
          {isRunning ? 'Running...' : 'Start Visualization'}
        </button>
        <button
          onClick={onGenerateWalls}
          disabled={isRunning}
          className="btn btn-secondary"
        >
          Generate Walls
        </button>
      </div>

      {/* Legend */}
      <div className="control-section">
        <Legend />
      </div>

      {/* Statistics */}
      {stats && (
        <div className="control-section">
          <h3>Statistics</h3>
          <div className="stats">
            <div className="stat-item">
              <span className="stat-label">Nodes Visited:</span>
              <span className="stat-value">{stats.nodesVisited}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Path Length:</span>
              <span className="stat-value">{stats.pathLength}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Execution Time:</span>
              <span className="stat-value">
                {(stats.executionTime * 1000).toFixed(2)} ms
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="control-section">
        <h3>Instructions</h3>
        <ul className="instructions">
          <li>Click to add/remove walls</li>
          <li>Drag start (green) or end (red)</li>
          <li>Click "Start Visualization" to run</li>
        </ul>
      </div>
    </div>
  );
};