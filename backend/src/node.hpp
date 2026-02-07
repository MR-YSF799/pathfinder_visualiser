#ifndef NODE_HPP
#define NODE_HPP

#include <utility>
#include <cmath>

/**
 * Structure représentant une position dans la grille
 */
struct Position {
    int row;
    int col;
    
    Position(int r = 0, int c = 0) : row(r), col(c) {}
    
    bool operator==(const Position& other) const {
        return row == other.row && col == other.col;
    }
    
    bool operator<(const Position& other) const {
        if (row != other.row) return row < other.row;
        return col < other.col;
    }
};

/**
 * Structure représentant un nœud dans la grille
 * Utilisé pour les algorithmes de pathfinding
 */
struct Node {
    Position pos;           // Position du nœud
    double gCost;          // Coût depuis le départ (Dijkstra/A*)
    double hCost;          // Heuristique vers l'arrivée (A* seulement)
    double fCost;          // Coût total : g + h
    Position parent;       // Nœud parent pour reconstruire le chemin
    bool visited;          // Nœud déjà visité
    bool isWall;           // Nœud est un mur
    
    Node() : pos(0, 0), gCost(INFINITY), hCost(0), fCost(INFINITY), 
             parent(-1, -1), visited(false), isWall(false) {}
    
    Node(Position p, bool wall = false) 
        : pos(p), gCost(INFINITY), hCost(0), fCost(INFINITY), 
          parent(-1, -1), visited(false), isWall(wall) {}
    
    /**
     * Calcule l'heuristique Manhattan entre ce nœud et la cible
     * Utilisé pour A*
     */
    void calculateHeuristic(const Position& target) {
        hCost = std::abs(pos.row - target.row) + std::abs(pos.col - target.col);
    }
    
    /**
     * Met à jour le coût total (fCost = gCost + hCost)
     */
    void updateFCost() {
        fCost = gCost + hCost;
    }
};

/**
 * Comparateur pour la priority queue
 * Les nœuds avec le plus petit fCost ont la priorité
 */
struct CompareNode {
    bool operator()(const Node& a, const Node& b) const {
        if (a.fCost != b.fCost) {
            return a.fCost > b.fCost;
        }
        return a.hCost > b.hCost;
    }
};

#endif // NODE_HPP