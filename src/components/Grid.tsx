/**
 * Composant Grid - Grille interactive principale
 */

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Cell } from './Cell';
import { Node, Position, CellState, positionsEqual } from '../types/Node';
import { GridConfig } from '../types/Grid';

/**
 * Props du composant Grid
 */
interface GridProps {
  nodes: Node[][];
  config: GridConfig;
  startPosition: Position | null;
  endPosition: Position | null;
  onNodesChange: (nodes: Node[][]) => void;
  onStartPositionChange: (position: Position) => void;
  onEndPositionChange: (position: Position) => void;
  isRunning: boolean;
}

/**
 * Mode d'interaction de la souris
 */
enum MouseMode {
  NONE,
  DRAWING_WALLS,
  ERASING_WALLS,
  DRAGGING_START,
  DRAGGING_END
}

/**
 * Composant Grid
 * Gère l'affichage et les interactions avec la grille
 */
export const Grid: React.FC<GridProps> = ({
  nodes,
  config,
  startPosition,
  endPosition,
  onNodesChange,
  onStartPositionChange,
  onEndPositionChange,
  isRunning
}) => {
  const [mouseMode, setMouseMode] = useState<MouseMode>(MouseMode.NONE);
  const [isMouseDown, setIsMouseDown] = useState<boolean>(false);
  const gridRef = useRef<HTMLDivElement>(null);

  /**
   * Copie profonde de la grille de nœuds
   */
  const cloneNodes = useCallback((nodesToClone: Node[][]): Node[][] => {
    return nodesToClone.map(row =>
      row.map(node => ({ ...node }))
    );
  }, []);

  /**
   * Met à jour l'état d'une cellule
   */
  const updateCellState = useCallback(
    (position: Position, newState: CellState, isWall: boolean): void => {
      const newNodes = cloneNodes(nodes);
      newNodes[position.row][position.col].state = newState;
      newNodes[position.row][position.col].isWall = isWall;
      onNodesChange(newNodes);
    },
    [nodes, onNodesChange, cloneNodes]
  );

  /**
   * Gère le début d'une interaction (mousedown)
   */
  const handleMouseDown = useCallback(
    (position: Position): void => {
      if (isRunning) return;

      setIsMouseDown(true);

      // Vérifier si on clique sur le point de départ
      if (startPosition && positionsEqual(position, startPosition)) {
        setMouseMode(MouseMode.DRAGGING_START);
        return;
      }

      // Vérifier si on clique sur le point d'arrivée
      if (endPosition && positionsEqual(position, endPosition)) {
        setMouseMode(MouseMode.DRAGGING_END);
        return;
      }

      // Sinon, dessiner/effacer des murs
      const cell = nodes[position.row][position.col];
      if (cell.isWall) {
        setMouseMode(MouseMode.ERASING_WALLS);
        updateCellState(position, CellState.DEFAULT, false);
      } else {
        setMouseMode(MouseMode.DRAWING_WALLS);
        updateCellState(position, CellState.WALL, true);
      }
    },
    [nodes, startPosition, endPosition, isRunning, updateCellState]
  );

  /**
   * Gère le déplacement de la souris (mousemove)
   */
  const handleMouseEnter = useCallback(
    (position: Position): void => {
      if (!isMouseDown || isRunning) return;

      switch (mouseMode) {
        case MouseMode.DRAGGING_START:
          // Ne pas permettre de déplacer sur un mur ou sur end
          if (
            !nodes[position.row][position.col].isWall &&
            !(endPosition && positionsEqual(position, endPosition))
          ) {
            onStartPositionChange(position);
          }
          break;

        case MouseMode.DRAGGING_END:
          // Ne pas permettre de déplacer sur un mur ou sur start
          if (
            !nodes[position.row][position.col].isWall &&
            !(startPosition && positionsEqual(position, startPosition))
          ) {
            onEndPositionChange(position);
          }
          break;

        case MouseMode.DRAWING_WALLS:
          // Ne pas dessiner sur start ou end
          if (
            !(startPosition && positionsEqual(position, startPosition)) &&
            !(endPosition && positionsEqual(position, endPosition))
          ) {
            updateCellState(position, CellState.WALL, true);
          }
          break;

        case MouseMode.ERASING_WALLS:
          updateCellState(position, CellState.DEFAULT, false);
          break;
      }
    },
    [
      isMouseDown,
      mouseMode,
      nodes,
      startPosition,
      endPosition,
      isRunning,
      updateCellState,
      onStartPositionChange,
      onEndPositionChange
    ]
  );

  /**
   * Gère la fin d'une interaction (mouseup)
   */
  const handleMouseUp = useCallback((): void => {
    setIsMouseDown(false);
    setMouseMode(MouseMode.NONE);
  }, []);

  /**
   * Gestionnaire global de mouseup pour gérer les cas où la souris sort de la grille
   */
  useEffect(() => {
    const handleGlobalMouseUp = (): void => {
      handleMouseUp();
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [handleMouseUp]);

  return (
    <div className="grid-container">
      <div
        ref={gridRef}
        className="grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${config.cols}, ${config.cellSize}px)`,
          gridTemplateRows: `repeat(${config.rows}, ${config.cellSize}px)`,
          gap: '1px',
          backgroundColor: '#ddd'
        }}
      >
        {nodes.map((row, rowIndex) =>
          row.map((node, colIndex) => (
            <Cell
              key={`${rowIndex}-${colIndex}`}
              position={node.position}
              state={node.state}
              size={config.cellSize}
              onMouseDown={handleMouseDown}
              onMouseEnter={handleMouseEnter}
              onMouseUp={handleMouseUp}
            />
          ))
        )}
      </div>
    </div>
  );
};