/**
 * Types pour les requêtes et réponses de l'API
 */

import { Position } from './Node';

/**
 * Algorithmes de pathfinding disponibles
 */
export enum Algorithm {
  DIJKSTRA = 'dijkstra',
  ASTAR = 'astar'
}

/**
 * Requête pour calculer un chemin
 */
export interface PathfindingRequest {
  algorithm: Algorithm;
  grid: number[][];
  start: [number, number];
  end: [number, number];
}

/**
 * Statistiques d'exécution de l'algorithme
 */
export interface PathfindingStats {
  nodesVisited: number;
  pathLength: number;
  executionTime: number;
  pathFound: boolean;
}

/**
 * Réponse du calcul de chemin
 */
export interface PathfindingResponse {
  visited: [number, number][];
  path: [number, number][];
  stats: PathfindingStats;
  algorithm: string;
}

/**
 * Réponse d'erreur de l'API
 */
export interface ApiError {
  error: string;
}

/**
 * Type guard pour vérifier si la réponse est une erreur
 */
export const isApiError = (response: PathfindingResponse | ApiError): response is ApiError => {
  return 'error' in response;
};

/**
 * Convertit une position en tuple [row, col]
 */
export const positionToTuple = (pos: Position): [number, number] => {
  return [pos.row, pos.col];
};

/**
 * Convertit un tuple [row, col] en position
 */
export const tupleToPosition = (tuple: [number, number]): Position => {
  return { row: tuple[0], col: tuple[1] };
};