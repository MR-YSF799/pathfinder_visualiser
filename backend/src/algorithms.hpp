#ifndef ALGORITHMS_HPP
#define ALGORITHMS_HPP

#include <vector>
#include <string>
#include <algorithm> // <--- FIX: Added this for std::reverse
#include "grid.hpp"
#include "node.hpp"

struct PathfindingResult {
    std::vector<Position> path;
    std::vector<Position> visited;
    bool pathFound = false;
    double executionTime = 0;
    int nodesVisited = 0;
    int pathLength = 0;
};

class PathfindingAlgorithm {
public:
    virtual ~PathfindingAlgorithm() = default;
    virtual PathfindingResult findPath(Grid& grid, const Position& start, const Position& end) = 0;
    virtual std::string getName() const = 0;

protected:
    std::vector<Position> reconstructPath(Grid& grid, const Position& start, const Position& end) {
        std::vector<Position> path;
        Position current = end;
        
        while (!(current == start)) {
            path.push_back(current);
            current = grid.getNode(current).parent;
        }
        path.push_back(start);
        
        // This is where std::reverse is used
        std::reverse(path.begin(), path.end()); 
        return path;
    }
};

#endif