/**
 * Types pour les nœuds de la grille
 */

/**
 * Position dans la grille (row, col)
 */
export interface Position {
  row: number;
  col: number;
}

/**
 * États possibles d'une cellule
 */
export enum CellState {
  DEFAULT = 'default',
  START = 'start',
  END = 'end',
  WALL = 'wall',
  VISITED = 'visited',
  PATH = 'path'
}

/**
 * Représentation d'un nœud dans la grille
 */
export interface Node {
  position: Position;
  state: CellState;
  isWall: boolean;
}

/**
 * Helper pour créer une position
 */
export const createPosition = (row: number, col: number): Position => ({
  row,
  col
});

/**
 * Vérifie si deux positions sont égales
 */
export const positionsEqual = (pos1: Position, pos2: Position): boolean => {
  return pos1.row === pos2.row && pos1.col === pos2.col;
};