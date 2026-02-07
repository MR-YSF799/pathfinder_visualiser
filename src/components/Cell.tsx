/**
 * Composant représentant une cellule individuelle de la grille
 */

import React from 'react';
import { CellState, Position } from '../types/Node';

/**
 * Props du composant Cell
 */
interface CellProps {
  position: Position;
  state: CellState;
  size: number;
  onMouseDown: (position: Position) => void;
  onMouseEnter: (position: Position) => void;
  onMouseUp: () => void;
}

/**
 * Composant Cell
 * Représente une cellule cliquable de la grille
 */
export const Cell: React.FC<CellProps> = ({
  position,
  state,
  size,
  onMouseDown,
  onMouseEnter,
  onMouseUp
}) => {
  const handleMouseDown = (): void => {
    onMouseDown(position);
  };

  const handleMouseEnter = (): void => {
    onMouseEnter(position);
  };

  const handleMouseUp = (): void => {
    onMouseUp();
  };

  return (
    <div
      className={`cell cell-${state}`}
      style={{
        width: `${size}px`,
        height: `${size}px`
      }}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      onMouseUp={handleMouseUp}
    />
  );
};