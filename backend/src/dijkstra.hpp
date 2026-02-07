#ifndef DIJKSTRA_HPP
#define DIJKSTRA_HPP

#include <queue>
#include <vector>
#include <chrono>
#include "algorithms.hpp"
#include "grid.hpp"
#include "node.hpp"

/**
 * Implémentation de l'algorithme de Dijkstra
 * 
 * Algorithme de recherche de plus court chemin qui explore les nœuds
 * par ordre croissant de distance depuis le point de départ.
 * 
 * Complexité temporelle: O((V + E) log V) avec priority queue
 * Complexité spatiale: O(V)
 * 
 * Garantit de trouver le plus court chemin dans un graphe pondéré
 * avec des poids positifs.
 */
class Dijkstra : public PathfindingAlgorithm {
public:
    PathfindingResult findPath(Grid& grid, 
                              const Position& start, 
                              const Position& end) override {
        auto startTime = std::chrono::high_resolution_clock::now();
        
        PathfindingResult result;
        grid.reset();
        
        // Vérifier que les positions sont valides
        if (!grid.isValid(start) || !grid.isValid(end)) {
            result.pathFound = false;
            return result;
        }
        
        if (!grid.isWalkable(start) || !grid.isWalkable(end)) {
            result.pathFound = false;
            return result;
        }
        
        // Priority queue pour explorer les nœuds par ordre de coût
        std::priority_queue<Node, std::vector<Node>, CompareNode> openSet;
        
        // Initialiser le nœud de départ
        Node& startNode = grid.getNode(start);
        startNode.gCost = 0;
        startNode.hCost = 0;  // Dijkstra n'utilise pas d'heuristique
        startNode.fCost = 0;
        openSet.push(startNode);
        
        while (!openSet.empty()) {
            // Récupérer le nœud avec le plus petit coût
            Node current = openSet.top();
            openSet.pop();
            
            // Si ce nœud a déjà été visité, passer au suivant
            Node& currentNode = grid.getNode(current.pos);
            if (currentNode.visited) {
                continue;
            }
            
            // Marquer comme visité
            currentNode.visited = true;
            result.visited.push_back(current.pos);
            result.nodesVisited++;
            
            // Si on a atteint la destination, reconstruire le chemin
            if (current.pos == end) {
                result.path = reconstructPath(grid, start, end);
                result.pathLength = result.path.size();
                result.pathFound = true;
                break;
            }
            
            // Explorer les voisins
            std::vector<Position> neighbors = grid.getNeighbors(current.pos);
            for (const Position& neighborPos : neighbors) {
                Node& neighbor = grid.getNode(neighborPos);
                
                // Si déjà visité, ignorer
                if (neighbor.visited) {
                    continue;
                }
                
                // Calculer le nouveau coût pour atteindre ce voisin
                // Dans une grille simple, le coût de déplacement est 1
                double newGCost = currentNode.gCost + 1.0;
                
                // Si on a trouvé un meilleur chemin vers ce voisin
                if (newGCost < neighbor.gCost) {
                    neighbor.gCost = newGCost;
                    neighbor.fCost = newGCost;  // Pour Dijkstra, fCost = gCost
                    neighbor.parent = current.pos;
                    
                    // Ajouter à la priority queue
                    openSet.push(neighbor);
                }
            }
        }
        
        auto endTime = std::chrono::high_resolution_clock::now();
        std::chrono::duration<double> duration = endTime - startTime;
        result.executionTime = duration.count();
        
        return result;
    }
    
    std::string getName() const override {
        return "Dijkstra";
    }
};

#endif // DIJKSTRA_HPP