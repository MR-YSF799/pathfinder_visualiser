/**
 * Types pour la grille
 */

import { Node, Position } from './Node';

/**
 * Configuration de la grille
 */
export interface GridConfig {
  rows: number;
  cols: number;
  cellSize: number;
}

/**
 * Représentation de la grille complète
 */
export interface Grid {
  nodes: Node[][];
  config: GridConfig;
  startPosition: Position | null;
  endPosition: Position | null;
}

/**
 * Configuration par défaut de la grille
 */
export const DEFAULT_GRID_CONFIG: GridConfig = {
  rows: 20,
  cols: 30,
  cellSize: 25
};