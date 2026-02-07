#include "server.hpp"
#include <iostream>
#include <chrono>

PathfindingServer::PathfindingServer(int port) : port(port) {
    setupRoutes();
}

void PathfindingServer::setupRoutes() {
    // Endpoint de santé
    server.Get("/health", [](const httplib::Request&, httplib::Response& res) {
        res.set_content("{\"status\": \"ok\"}", "application/json");
    });
    
    // Endpoint principal de pathfinding
    server.Post("/pathfinding", [this](const httplib::Request& req, httplib::Response& res) {
        try {
            auto reqJson = json::parse(req.body);
            auto response = handlePathfindingRequest(reqJson);
            res.set_content(response.dump(), "application/json");
        } catch (const std::exception& e) {
            res.status = 400;
            json error = {{"error", e.what()}};
            res.set_content(error.dump(), "application/json");
        }
    });
    
    // Options pour CORS
    server.Options("/pathfinding", [](const httplib::Request&, httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        res.set_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
        res.set_header("Access-Control-Allow-Headers", "Content-Type");
    });
    
    // Middleware CORS pour toutes les routes
    server.set_pre_routing_handler([](const httplib::Request& req, httplib::Response& res) {
        res.set_header("Access-Control-Allow-Origin", "*");
        return httplib::Server::HandlerResponse::Unhandled;
    });
    
    // Gestionnaire d'erreurs
    server.set_exception_handler([](const httplib::Request&, httplib::Response& res, std::exception_ptr ep) {
        try {
            if (ep) std::rethrow_exception(ep);
        } catch (const std::exception& e) {
            res.status = 500;
            json error = {{"error", "Internal server error"}, {"details", e.what()}};
            res.set_content(error.dump(), "application/json");
        } catch (...) {
            res.status = 500;
            res.set_content("{\"error\": \"Unknown error\"}", "application/json");
        }
    });
}

Grid PathfindingServer::parseGrid(const json& gridJson) {
    if (!gridJson.is_array() || gridJson.empty() || !gridJson[0].is_array()) {
        throw std::runtime_error("Format de grille invalide");
    }
    
    int rows = gridJson.size();
    int cols = gridJson[0].size();
    
    Grid grid(rows, std::vector<int>(cols, 0));
    
    for (int i = 0; i < rows; ++i) {
        if (!gridJson[i].is_array() || gridJson[i].size() != cols) {
            throw std::runtime_error("Lignes de grille inconsistantes");
        }
        for (int j = 0; j < cols; ++j) {
            int cellValue = gridJson[i][j];
            if (cellValue != 0 && cellValue != 1) {
                throw std::runtime_error("Valeur de cellule invalide (doit être 0 ou 1)");
            }
            grid[i][j] = cellValue;
        }
    }
    
    return grid;
}

json PathfindingServer::handlePathfindingRequest(const json& req) {
    // Validation des champs requis
    if (!req.contains("algorithm") || !req.contains("grid") || 
        !req.contains("start") || !req.contains("end")) {
        throw std::runtime_error("Champs manquants dans la requête");
    }
    
    std::string algorithm = req["algorithm"];
    Grid grid = parseGrid(req["grid"]);
    
    // Validation des coordonnées start
    if (!req["start"].is_array() || req["start"].size() != 2) {
        throw std::runtime_error("Format de 'start' invalide");
    }
    int startRow = req["start"][0];
    int startCol = req["start"][1];
    
    // Validation des coordonnées end
    if (!req["end"].is_array() || req["end"].size() != 2) {
        throw std::runtime_error("Format de 'end' invalide");
    }
    int endRow = req["end"][0];
    int endCol = req["end"][1];
    
    // Validation des limites
    int rows = grid.size();
    int cols = grid[0].size();
    
    if (startRow < 0 || startRow >= rows || startCol < 0 || startCol >= cols) {
        throw std::runtime_error("Coordonnées 'start' hors limites");
    }
    if (endRow < 0 || endRow >= rows || endCol < 0 || endCol >= cols) {
        throw std::runtime_error("Coordonnées 'end' hors limites");
    }
    if (grid[startRow][startCol] == 1) {
        throw std::runtime_error("Cellule 'start' est un mur");
    }
    if (grid[endRow][endCol] == 1) {
        throw std::runtime_error("Cellule 'end' est un mur");
    }
    
    // Exécution de l'algorithme avec mesure du temps
    auto startTime = std::chrono::high_resolution_clock::now();
    
    PathfindingResult result;
    if (algorithm == "dijkstra") {
        result = dijkstra(grid, {startRow, startCol}, {endRow, endCol});
    } else if (algorithm == "astar") {
        result = aStar(grid, {startRow, startCol}, {endRow, endCol});
    } else {
        throw std::runtime_error("Algorithme non supporté: " + algorithm);
    }
    
    auto endTime = std::chrono::high_resolution_clock::now();
    auto duration = std::chrono::duration<double, std::milli>(endTime - startTime);
    
    // Construction de la réponse
    json response;
    response["visited"] = json::array();
    response["path"] = json::array();
    
    for (const auto& pos : result.visited) {
        response["visited"].push_back({pos.row, pos.col});
    }
    
    if (result.pathFound) {
        for (const auto& pos : result.path) {
            response["path"].push_back({pos.row, pos.col});
        }
    }
    
    response["stats"] = {
        {"nodesVisited", result.visited.size()},
        {"pathLength", result.pathFound ? result.path.size() : 0},
        {"executionTime", duration.count()},
        {"pathFound", result.pathFound}
    };
    
    return response;
}

void PathfindingServer::run() {
    std::cout << "🌍 Démarrage du serveur sur http://localhost:" << port << std::endl;
    server.listen("0.0.0.0", port);
}