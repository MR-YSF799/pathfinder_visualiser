/**
 * Page principale du visualiseur de pathfinding
 */

import React, { useState, useCallback, useRef } from 'react';
import { Navbar } from '../components/Navbar';
import { ControlPanel } from '../components/ControlPanel';
import { Grid } from '../components/Grid';
import { Node, Position, CellState, createPosition } from '../types/Node';
import { GridConfig, DEFAULT_GRID_CONFIG } from '../types/Grid';
import { Algorithm, positionToTuple, tupleToPosition } from '../types/Api';
import { apiClient, isApiError } from '../services/api';

/**
 * Crée une grille vide avec des nœuds par défaut
 */
const createEmptyGrid = (config: GridConfig, startPos: Position, endPos: Position): Node[][] => {
  const grid: Node[][] = [];
  for (let row = 0; row < config.rows; row++) {
    const currentRow: Node[] = [];
    for (let col = 0; col < config.cols; col++) {
      const position = createPosition(row, col);
      let state = CellState.DEFAULT;
      
      // Définir les états pour start et end
      if (position.row === startPos.row && position.col === startPos.col) {
        state = CellState.START;
      } else if (position.row === endPos.row && position.col === endPos.col) {
        state = CellState.END;
      }
      
      currentRow.push({
        position,
        state,
        isWall: false
      });
    }
    grid.push(currentRow);
  }
  return grid;
};

/**
 * Page Visualizer
 */
export const Visualizer: React.FC = () => {
  const [gridConfig] = useState<GridConfig>(DEFAULT_GRID_CONFIG);
  const [startPosition, setStartPosition] = useState<Position>(createPosition(10, 5));
  const [endPosition, setEndPosition] = useState<Position>(createPosition(10, 24));
  const [nodes, setNodes] = useState<Node[][]>(() => 
    createEmptyGrid(gridConfig, createPosition(10, 5), createPosition(10, 24))
  );
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<Algorithm>(Algorithm.ASTAR);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [stats, setStats] = useState<{
    nodesVisited: number;
    pathLength: number;
    executionTime: number;
  } | null>(null);

  const animationTimeouts = useRef<number[]>([]);

  /**
   * Efface tous les timeouts d'animation en cours
   */
  const clearAnimationTimeouts = useCallback((): void => {
    animationTimeouts.current.forEach(timeout => clearTimeout(timeout));
    animationTimeouts.current = [];
  }, []);

  /**
   * Réinitialise la grille complètement
   */
  const handleResetGrid = useCallback((): void => {
    if (isRunning) return;
    
    clearAnimationTimeouts();
    const newStartPos = createPosition(10, 5);
    const newEndPos = createPosition(10, 24);
    setNodes(createEmptyGrid(gridConfig, newStartPos, newEndPos));
    setStartPosition(newStartPos);
    setEndPosition(newEndPos);
    setStats(null);
  }, [gridConfig, isRunning, clearAnimationTimeouts]);

  /**
   * Efface uniquement le chemin et les nœuds visités
   */
  const handleClearPath = useCallback((): void => {
    if (isRunning) return;

    clearAnimationTimeouts();
    const newNodes = nodes.map(row =>
      row.map(node => {
        if (node.state === CellState.VISITED || node.state === CellState.PATH) {
          return { ...node, state: CellState.DEFAULT };
        }
        return node;
      })
    );
    setNodes(newNodes);
    setStats(null);
  }, [nodes, isRunning, clearAnimationTimeouts]);

  /**
   * Met à jour la position de départ et la grille
   */
  const handleStartPositionChange = useCallback(
    (newPosition: Position): void => {
      const newNodes = nodes.map((row, rowIndex) =>
        row.map((node, colIndex) => {
          // Enlever l'ancien start
          if (node.state === CellState.START) {
            return { ...node, state: CellState.DEFAULT };
          }
          // Ajouter le nouveau start
          if (rowIndex === newPosition.row && colIndex === newPosition.col) {
            return { ...node, state: CellState.START };
          }
          return node;
        })
      );
      setStartPosition(newPosition);
      setNodes(newNodes);
    },
    [nodes]
  );

  /**
   * Met à jour la position d'arrivée et la grille
   */
  const handleEndPositionChange = useCallback(
    (newPosition: Position): void => {
      const newNodes = nodes.map((row, rowIndex) =>
        row.map((node, colIndex) => {
          // Enlever l'ancien end
          if (node.state === CellState.END) {
            return { ...node, state: CellState.DEFAULT };
          }
          // Ajouter le nouveau end
          if (rowIndex === newPosition.row && colIndex === newPosition.col) {
            return { ...node, state: CellState.END };
          }
          return node;
        })
      );
      setEndPosition(newPosition);
      setNodes(newNodes);
    },
    [nodes]
  );

  /**
   * Génère des murs aléatoires
   */
  const handleGenerateWalls = useCallback((): void => {
    if (isRunning) return;

    const newNodes = nodes.map((row, rowIndex) =>
      row.map((node, colIndex) => {
        // Ne pas placer de murs sur start ou end
        const isStart = rowIndex === startPosition.row && colIndex === startPosition.col;
        const isEnd = rowIndex === endPosition.row && colIndex === endPosition.col;
        
        if (isStart || isEnd) {
          return node;
        }

        // 30% de chance d'avoir un mur
        const shouldBeWall = Math.random() < 0.3;
        return {
          ...node,
          state: shouldBeWall ? CellState.WALL : CellState.DEFAULT,
          isWall: shouldBeWall
        };
      })
    );

    setNodes(newNodes);
  }, [nodes, startPosition, endPosition, isRunning]);

  /**
   * Anime les nœuds visités et le chemin
   */
  const animatePathfinding = useCallback(
    (visited: Position[], path: Position[]): void => {
      // Animer les nœuds visités
      visited.forEach((pos, index) => {
        const timeout = window.setTimeout(() => {
          setNodes(prevNodes => {
            const newNodes = prevNodes.map(row =>
              row.map(node => {
                if (node.position.row === pos.row && node.position.col === pos.col) {
                  // Ne pas modifier start et end
                  if (
                    (node.position.row === startPosition.row &&
                      node.position.col === startPosition.col) ||
                    (node.position.row === endPosition.row &&
                      node.position.col === endPosition.col)
                  ) {
                    return node;
                  }
                  return { ...node, state: CellState.VISITED };
                }
                return node;
              })
            );
            return newNodes;
          });
        }, 20 * index);
        animationTimeouts.current.push(timeout);
      });

      // Animer le chemin final après les nœuds visités
      const pathStartDelay = 20 * visited.length + 100;
      path.forEach((pos, index) => {
        const timeout = window.setTimeout(() => {
          setNodes(prevNodes => {
            const newNodes = prevNodes.map(row =>
              row.map(node => {
                if (node.position.row === pos.row && node.position.col === pos.col) {
                  // Ne pas modifier start et end
                  if (
                    (node.position.row === startPosition.row &&
                      node.position.col === startPosition.col) ||
                    (node.position.row === endPosition.row &&
                      node.position.col === endPosition.col)
                  ) {
                    return node;
                  }
                  return { ...node, state: CellState.PATH };
                }
                return node;
              })
            );
            return newNodes;
          });
        }, pathStartDelay + 30 * index);
        animationTimeouts.current.push(timeout);
      });

      // Arrêter l'état running après l'animation
      const finalTimeout = window.setTimeout(() => {
        setIsRunning(false);
      }, pathStartDelay + 30 * path.length);
      animationTimeouts.current.push(finalTimeout);
    },
    [startPosition, endPosition]
  );

  /**
   * Lance la visualisation de l'algorithme
   */
  const handleStartVisualization = useCallback(async (): Promise<void> => {
    if (isRunning) return;

    // Effacer les chemins précédents
    handleClearPath();

    setIsRunning(true);

    // Convertir la grille en format API
    const gridData: number[][] = nodes.map(row =>
      row.map(node => (node.isWall ? 1 : 0))
    );

    try {
      const response = await apiClient.findPath({
        algorithm: selectedAlgorithm,
        grid: gridData,
        start: positionToTuple(startPosition),
        end: positionToTuple(endPosition)
      });

      if (isApiError(response)) {
        alert(`Erreur: ${response.error}`);
        setIsRunning(false);
        return;
      }

      // Convertir les résultats
      const visitedPositions = response.visited.map(tupleToPosition);
      const pathPositions = response.path.map(tupleToPosition);

      // Mettre à jour les stats
      setStats({
        nodesVisited: response.stats.nodesVisited,
        pathLength: response.stats.pathLength,
        executionTime: response.stats.executionTime
      });

      // Animer
      animatePathfinding(visitedPositions, pathPositions);
    } catch (error) {
      console.error('Error during visualization:', error);
      alert('Une erreur est survenue lors de la visualisation');
      setIsRunning(false);
    }
  }, [
    nodes,
    startPosition,
    endPosition,
    selectedAlgorithm,
    isRunning,
    handleClearPath,
    animatePathfinding
  ]);

  return (
    <div className="visualizer">
      <Navbar
        onResetGrid={handleResetGrid}
        onClearPath={handleClearPath}
        isRunning={isRunning}
      />
      <div className="visualizer-content">
        <ControlPanel
          selectedAlgorithm={selectedAlgorithm}
          onAlgorithmChange={setSelectedAlgorithm}
          onStartVisualization={handleStartVisualization}
          onGenerateWalls={handleGenerateWalls}
          isRunning={isRunning}
          stats={stats}
        />
        <Grid
          nodes={nodes}
          config={gridConfig}
          startPosition={startPosition}
          endPosition={endPosition}
          onNodesChange={setNodes}
          onStartPositionChange={handleStartPositionChange}
          onEndPositionChange={handleEndPositionChange}
          isRunning={isRunning}
        />
      </div>
    </div>
  );
};