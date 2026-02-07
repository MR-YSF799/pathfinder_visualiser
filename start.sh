#!/bin/bash

# Script de démarrage rapide pour Pathfinding Visualizer
# Ce script installe, compile et lance l'application complète

# Couleurs pour les messages
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Pathfinding Visualizer - Setup & Start         ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════╝${NC}"
echo ""

# Fonction pour vérifier si une commande existe
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Vérification des prérequis
echo -e "${YELLOW}→ Vérification des prérequis...${NC}"

if ! command_exists g++; then
    echo -e "${RED}✗ g++ n'est pas installé${NC}"
    echo "  Installez-le avec: sudo apt install g++"
    exit 1
fi

if ! command_exists make; then
    echo -e "${RED}✗ make n'est pas installé${NC}"
    echo "  Installez-le avec: sudo apt install make"
    exit 1
fi

if ! command_exists node; then
    echo -e "${RED}✗ Node.js n'est pas installé${NC}"
    echo "  Installez-le depuis: https://nodejs.org/"
    exit 1
fi

if ! command_exists npm; then
    echo -e "${RED}✗ npm n'est pas installé${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Tous les prérequis sont installés${NC}"
echo ""

# Installation et compilation du backend
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}    BACKEND C++${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}"

cd backend

# Vérifier si les dépendances sont déjà installées
if [ ! -d "include" ]; then
    echo -e "${YELLOW}→ Installation des dépendances C++...${NC}"
    make deps
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ Erreur lors de l'installation des dépendances${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ Dépendances C++ déjà installées${NC}"
fi

# Vérifier si l'exécutable existe déjà
if [ ! -f "pathfinding-server" ]; then
    echo -e "${YELLOW}→ Compilation du serveur C++...${NC}"
    make
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ Erreur lors de la compilation${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ Serveur déjà compilé${NC}"
fi

echo -e "${GREEN}✓ Backend prêt${NC}"
echo ""

# Installation du frontend
echo -e "${BLUE}═══════════════════════════════════════${NC}"
echo -e "${BLUE}    FRONTEND React${NC}"
echo -e "${BLUE}═══════════════════════════════════════${NC}"

cd ../frontend

if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}→ Installation des dépendances npm...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ Erreur lors de l'installation npm${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}✓ Dépendances npm déjà installées${NC}"
fi

echo -e "${GREEN}✓ Frontend prêt${NC}"
echo ""

# Démarrage des serveurs
echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  Démarrage de l'application...                   ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
echo ""

cd ..

# Fonction pour nettoyer à la sortie
cleanup() {
    echo ""
    echo -e "${YELLOW}→ Arrêt des serveurs...${NC}"
    kill $BACKEND_PID 2>/dev/null
    kill $FRONTEND_PID 2>/dev/null
    echo -e "${GREEN}✓ Serveurs arrêtés${NC}"
    exit 0
}

trap cleanup SIGINT SIGTERM

# Démarrer le backend
echo -e "${BLUE}→ Démarrage du backend C++ (port 8080)...${NC}"
cd backend
./pathfinding-server &
BACKEND_PID=$!
cd ..

# Attendre que le backend soit prêt
sleep 2

# Vérifier que le backend est démarré
if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo -e "${RED}✗ Le backend n'a pas démarré correctement${NC}"
    exit 1
fi

echo -e "${GREEN}✓ Backend démarré (PID: $BACKEND_PID)${NC}"

# Démarrer le frontend
echo -e "${BLUE}→ Démarrage du frontend React (port 3000)...${NC}"
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo -e "${GREEN}✓ Frontend démarré (PID: $FRONTEND_PID)${NC}"
echo ""

echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  🎉 Application démarrée avec succès!            ║${NC}"
echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📡 Backend API:${NC}  http://localhost:8080"
echo -e "${BLUE}🌐 Frontend:${NC}     http://localhost:3000"
echo ""
echo -e "${YELLOW}Appuyez sur Ctrl+C pour arrêter l'application${NC}"
echo ""

# Attendre la fin
wait