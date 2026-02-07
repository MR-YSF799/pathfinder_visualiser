/**
 * Service client pour communiquer avec l'API backend
 */

import {
  PathfindingRequest,
  PathfindingResponse,
  ApiError,
  isApiError
} from '../types/Api';

/**
 * Configuration de l'API
 */
const API_CONFIG = {
  baseURL: 'http://localhost:8080',
  timeout: 30000 // 30 secondes
};

/**
 * Classe pour gérer les appels à l'API
 */
class PathfindingApiClient {
  private baseURL: string;
  private timeout: number;

  constructor(baseURL: string = API_CONFIG.baseURL, timeout: number = API_CONFIG.timeout) {
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  /**
   * Appel générique à l'API avec gestion des erreurs
   */
  private async fetchWithTimeout(
    url: string,
    options: RequestInit
  ): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error('Délai d\'attente dépassé. Le serveur ne répond pas.');
      }
      throw error;
    }
  }

  /**
   * Vérifie que le serveur est accessible
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.fetchWithTimeout(`${this.baseURL}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      return response.ok;
    } catch (error) {
      console.error('Health check failed:', error);
      return false;
    }
  }

  /**
   * Calcule un chemin avec l'algorithme spécifié
   * @param request Paramètres de la requête
   * @returns Résultat du pathfinding ou erreur
   */
  async findPath(
    request: PathfindingRequest
  ): Promise<PathfindingResponse | ApiError> {
    try {
      const response = await this.fetchWithTimeout(
        `${this.baseURL}/pathfinding`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(request)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return data as ApiError;
      }

      return data as PathfindingResponse;
    } catch (error) {
      if (error instanceof Error) {
        return {
          error: `Erreur de connexion: ${error.message}. Vérifiez que le serveur backend est démarré.`
        };
      }
      return {
        error: 'Une erreur inconnue s\'est produite'
      };
    }
  }

  /**
   * Change l'URL de base de l'API
   */
  setBaseURL(url: string): void {
    this.baseURL = url;
  }

  /**
   * Récupère l'URL de base actuelle
   */
  getBaseURL(): string {
    return this.baseURL;
  }
}

/**
 * Instance singleton du client API
 */
export const apiClient = new PathfindingApiClient();

/**
 * Export pour faciliter l'import
 */
export { isApiError };
export type { PathfindingRequest, PathfindingResponse, ApiError };