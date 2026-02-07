# Makefile pour Pathfinding Visualizer Backend
CXX = g++
TARGET = pathfinding-server
SRC_DIR = src
BUILD_DIR = build
INCLUDE_DIR = include

SOURCES = $(SRC_DIR)/main.cpp
OBJECTS = $(BUILD_DIR)/main.o

# FIX: Added -D_WIN32_WINNT=0x0A00 for Windows 10+ support 
# and added -I$(INCLUDE_DIR) directly here
CXXFLAGS = -std=c++17 -Wall -Wextra -O2 -I$(SRC_DIR) -I$(INCLUDE_DIR) -D_WIN32_WINNT=0x0A00
LDFLAGS = -lpthread -lws2_32 # Added ws2_32 for Windows networking

COLOR_RESET = \033[0m
COLOR_GREEN = \033[32m
COLOR_YELLOW = \033[33m
COLOR_BLUE = \033[34m

all: $(BUILD_DIR) $(TARGET)
	@echo "$(COLOR_GREEN)✓ Compilation terminée!$(COLOR_RESET)"

$(BUILD_DIR):
	@mkdir -p $(BUILD_DIR)

$(TARGET): $(OBJECTS)
	@echo "$(COLOR_BLUE)→ Linkage...$(COLOR_RESET)"
	$(CXX) $(OBJECTS) -o $(TARGET) $(LDFLAGS)

$(BUILD_DIR)/main.o: $(SOURCES)
	@echo "$(COLOR_BLUE)→ Compilation...$(COLOR_RESET)"
	$(CXX) $(CXXFLAGS) -c $(SRC_DIR)/main.cpp -o $(BUILD_DIR)/main.o

clean:
	rm -rf $(BUILD_DIR) $(TARGET)

deps:
	@mkdir -p $(INCLUDE_DIR)
	@curl -sL https://raw.githubusercontent.com/yhirose/cpp-httplib/master/httplib.h -o $(INCLUDE_DIR)/httplib.h
	@curl -sL https://raw.githubusercontent.com/nlohmann/json/develop/single_include/nlohmann/json.hpp -o $(INCLUDE_DIR)/json.hpp