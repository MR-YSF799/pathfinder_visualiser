#ifndef GRID_HPP
#define GRID_HPP

#include <vector>
#include <stdexcept>
#include "node.hpp"

/**
 * Classe représentant une grille 2D pour le pathfinding
 */
class Grid {
private:
    std::vector<std::vector<Node>> nodes;
    int rows;
    int cols;
    
public:
    /**
     * Constructeur de la grille
     * @param r Nombre de lignes
     * @param c Nombre de colonnes
     */
    Grid(int r, int c) : rows(r), cols(c) {
        nodes.resize(rows, std::vector<Node>(cols));
        
        // Initialiser chaque nœud avec sa position
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                nodes[i][j] = Node(Position(i, j));
            }
        }
    }
    
    /**
     * Constructeur à partir d'une grille de valeurs (0 = libre, 1 = mur)
     */
    Grid(const std::vector<std::vector<int>>& gridData) {
        rows = gridData.size();
        if (rows == 0) {
            throw std::invalid_argument("La grille ne peut pas être vide");
        }
        cols = gridData[0].size();
        
        nodes.resize(rows, std::vector<Node>(cols));
        
        for (int i = 0; i < rows; i++) {
            if (gridData[i].size() != static_cast<size_t>(cols)) {
                throw std::invalid_argument("Toutes les lignes doivent avoir la même taille");
            }
            for (int j = 0; j < cols; j++) {
                bool isWall = (gridData[i][j] == 1);
                nodes[i][j] = Node(Position(i, j), isWall);
            }
        }
    }
    
    /**
     * Vérifie si une position est valide dans la grille
     */
    bool isValid(const Position& pos) const {
        return pos.row >= 0 && pos.row < rows && 
               pos.col >= 0 && pos.col < cols;
    }
    
    /**
     * Vérifie si une position est accessible (pas un mur)
     */
    bool isWalkable(const Position& pos) const {
        if (!isValid(pos)) return false;
        return !nodes[pos.row][pos.col].isWall;
    }
    
    /**
     * Récupère un nœud à une position donnée
     */
    Node& getNode(const Position& pos) {
        if (!isValid(pos)) {
            throw std::out_of_range("Position invalide dans la grille");
        }
        return nodes[pos.row][pos.col];
    }
    
    const Node& getNode(const Position& pos) const {
        if (!isValid(pos)) {
            throw std::out_of_range("Position invalide dans la grille");
        }
        return nodes[pos.row][pos.col];
    }
    
    /**
     * Récupère les voisins valides d'une position (4-connectivité)
     */
    std::vector<Position> getNeighbors(const Position& pos) const {
        std::vector<Position> neighbors;
        
        // Directions: haut, bas, gauche, droite
        const int dx[] = {-1, 1, 0, 0};
        const int dy[] = {0, 0, -1, 1};
        
        for (int i = 0; i < 4; i++) {
            Position neighbor(pos.row + dx[i], pos.col + dy[i]);
            if (isValid(neighbor) && isWalkable(neighbor)) {
                neighbors.push_back(neighbor);
            }
        }
        
        return neighbors;
    }
    
    /**
     * Réinitialise tous les nœuds pour un nouveau calcul
     */
    void reset() {
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                nodes[i][j].gCost = INFINITY;
                nodes[i][j].hCost = 0;
                nodes[i][j].fCost = INFINITY;
                nodes[i][j].parent = Position(-1, -1);
                nodes[i][j].visited = false;
            }
        }
    }
    
    int getRows() const { return rows; }
    int getCols() const { return cols; }
};

#endif // GRID_HPP