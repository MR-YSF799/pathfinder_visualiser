#ifndef ASTAR_HPP
#define ASTAR_HPP

#include <queue>
#include <vector>
#include <chrono>
#include "algorithms.hpp"
#include "grid.hpp"
#include "node.hpp"

/**
 * Implémentation de l'algorithme A* (A-star)
 * 
 * Algorithme de recherche de plus court chemin qui utilise une heuristique
 * pour guider la recherche vers l'objectif. Plus efficace que Dijkstra
 * car il explore moins de nœuds en prioritisant ceux proches de la cible.
 * 
 * Utilise la fonction de coût: f(n) = g(n) + h(n)
 * - g(n): coût réel depuis le départ
 * - h(n): estimation heuristique vers l'arrivée (distance de Manhattan)
 * 
 * Complexité temporelle: O((V + E) log V) avec priority queue
 * Complexité spatiale: O(V)
 * 
 * Avec une heuristique admissible, A* garantit de trouver le plus court chemin.
 */
class AStar : public PathfindingAlgorithm {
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
        
        // Priority queue pour explorer les nœuds par ordre de fCost
        std::priority_queue<Node, std::vector<Node>, CompareNode> openSet;
        
        // Initialiser le nœud de départ
        Node& startNode = grid.getNode(start);
        startNode.gCost = 0;
        startNode.calculateHeuristic(end);  // Calcul de l'heuristique
        startNode.updateFCost();
        openSet.push(startNode);
        
        while (!openSet.empty()) {
            // Récupérer le nœud avec le plus petit fCost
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
                    neighbor.calculateHeuristic(end);  // Heuristique de Manhattan
                    neighbor.updateFCost();            // fCost = gCost + hCost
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
        return "A*";
    }
};

#endif // ASTAR_HPP