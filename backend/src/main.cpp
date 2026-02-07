// main.cpp - Version corrigée
#include "server.hpp"
#include <iostream>
#include <chrono>

int main() {
    try {
        // Créer le serveur sur le port 8080
        PathfindingServer server(8080);
        
        // Afficher un message de démarrage
        std::cout << "================================================" << std::endl;
        std::cout << "  Pathfinding Visualizer - Backend Server" << std::endl;
        std::cout << "  Algorithmes: Dijkstra & A*" << std::endl;
        std::cout << "================================================" << std::endl;
        std::cout << std::endl;
        std::cout << "🌍 Serveur demarre sur http://localhost:8080" << std::endl;
        std::cout << "📡 Endpoints disponibles:" << std::endl;
        std::cout << "   GET  http://localhost:8080/" << std::endl;
        std::cout << "   GET  http://localhost:8080/health" << std::endl;
        std::cout << "   POST http://localhost:8080/pathfinding" << std::endl;
        std::cout << std::endl;
        std::cout << "Appuyez sur Ctrl+C pour arreter le serveur" << std::endl;
        std::cout << std::endl;
        
        // Démarrer le serveur
        server.start();
        
    } catch (const std::exception& e) {
        std::cerr << "❌ Erreur: " << e.what() << std::endl;
        return 1;
    }
    
    return 0;
}