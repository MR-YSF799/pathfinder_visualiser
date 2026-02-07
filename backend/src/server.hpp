#ifndef SERVER_HPP
#define SERVER_HPP

#include <string>
#include <memory>
#include <sstream>
#include <iostream>
#include "algorithms.hpp"
#include "dijkstra.hpp"
#include "astar.hpp"
#include "httplib.h"
#include "json.hpp"

using json = nlohmann::json;

class PathfindingServer {
private:
    httplib::Server server;
    int port;
    
    // ... votre code existant pour processPathfindingRequest ...
    
public:
    PathfindingServer(int p = 8080) : port(p) {
        setupRoutes();
    }
    
    void setupRoutes() {
        // DEBUG
        std::cout << "[SERVER] Setting up routes with CORS..." << std::endl;
        
        // 1. Headers par défaut pour toutes les réponses
        server.set_default_headers({
            {"Access-Control-Allow-Origin", "*"},
            {"Access-Control-Allow-Methods", "GET, POST, OPTIONS"},
            {"Access-Control-Allow-Headers", "Content-Type"}
        });
        
        // 2. Handler OPTIONS SPÉCIFIQUE avec headers explicites
        server.Options("/pathfinding", [](const httplib::Request& req, httplib::Response& res) {
            std::cout << "[CORS] OPTIONS request received for /pathfinding" << std::endl;
            
            // Headers CORS explicites pour OPTIONS
            res.set_header("Access-Control-Allow-Origin", "*");
            res.set_header("Access-Control-Allow-Methods", "POST, OPTIONS");
            res.set_header("Access-Control-Allow-Headers", "Content-Type");
            res.set_header("Access-Control-Max-Age", "3600");
            
            res.status = 200; // IMPORTANT: 200 OK pour prévol
        });
        
        // 3. Handler OPTIONS pour toutes les autres routes
        server.Options(R"(/.*)", [](const httplib::Request& req, httplib::Response& res) {
            res.set_header("Access-Control-Allow-Origin", "*");
            res.set_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            res.set_header("Access-Control-Allow-Headers", "Content-Type");
            res.status = 200;
        });
        
        // 4. Route POST pathfinding (existant)
        server.Post("/pathfinding", [this](const httplib::Request& req, httplib::Response& res) {
            std::cout << "[API] POST /pathfinding received" << std::endl;
            
            json response = processPathfindingRequest(req.body);
            res.set_content(response.dump(2), "application/json");
            
            if (response.contains("error")) {
                res.status = 400;
            } else {
                res.status = 200;
            }
        });
        
        // 5. Routes GET (existant)
        server.Get("/health", [](const httplib::Request&, httplib::Response& res) {
            json response;
            response["status"] = "healthy";
            response["service"] = "Pathfinding Visualizer API";
            response["version"] = "1.0.0";
            res.set_content(response.dump(2), "application/json");
        });
        
        server.Get("/", [](const httplib::Request&, httplib::Response& res) {
            json response;
            response["message"] = "Pathfinding Visualizer API";
            // ... votre code existant ...
            res.set_content(response.dump(2), "application/json");
        });
        
        std::cout << "[SERVER] Routes configured successfully" << std::endl;
    }
    
    void start() {
        std::cout << "[SERVER] Starting on port " << port << std::endl;
        server.listen("0.0.0.0", port);
    }
};

#endif // SERVER_HPP