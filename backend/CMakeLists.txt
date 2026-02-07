cmake_minimum_required(VERSION 3.16)
project(PathfindingVisualizerBackend VERSION 1.0.0)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

# Options de compilation
set(CMAKE_CXX_FLAGS "${CMAKE_CXX_FLAGS} -Wall -Wextra -O2")

# Recherche des dépendances
find_package(Threads REQUIRED)

# Téléchargement de httplib et nlohmann/json
include(FetchContent)

FetchContent_Declare(
    httplib
    GIT_REPOSITORY https://github.com/yhirose/cpp-httplib.git
    GIT_TAG        v0.11.3
)

FetchContent_Declare(
    nlohmann_json
    GIT_REPOSITORY https://github.com/nlohmann/json.git
    GIT_TAG        v3.11.2
)

FetchContent_MakeAvailable(httplib nlohmann_json)

# Fichiers sources
set(SOURCES
    src/main.cpp
    src/server.cpp
    src/dijkstra.cpp
    src/astar.cpp
)

# Inclure les headers
include_directories(include)

# Exécutable principal
add_executable(pathfinding-server ${SOURCES})

# Liaisons
target_include_directories(pathfinding-server PRIVATE
    ${PROJECT_SOURCE_DIR}/include
    ${httplib_SOURCE_DIR}
    ${nlohmann_json_SOURCE_DIR}/include
)

target_link_libraries(pathfinding-server PRIVATE Threads::Threads)

# Installation
install(TARGETS pathfinding-server DESTINATION bin)