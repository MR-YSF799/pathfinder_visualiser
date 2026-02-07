/**
 * Composant Navbar - Barre de navigation en haut de l'application
 */

import React from 'react';

/**
 * Props du composant Navbar
 */
interface NavbarProps {
  onResetGrid: () => void;
  onClearPath: () => void;
  isRunning: boolean;
}

/**
 * Composant Navbar
 * Barre de navigation avec titre et boutons d'actions globales
 */
export const Navbar: React.FC<NavbarProps> = ({
  onResetGrid,
  onClearPath,
  isRunning
}) => {
  return (
    <nav className="navbar">
      <div className="navbar-content">
        <h1 className="navbar-title">Pathfinding Visualizer</h1>
        <div className="navbar-actions">
          <button
            onClick={onClearPath}
            disabled={isRunning}
            className="btn btn-outline"
          >
            Clear Path
          </button>
          <button
            onClick={onResetGrid}
            disabled={isRunning}
            className="btn btn-outline"
          >
            Reset Grid
          </button>
        </div>
      </div>
    </nav>
  );
};