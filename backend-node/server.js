const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

// Implémentation simple de Dijkstra
function dijkstra(grid, start, end) {
    const rows = grid.length;
    const cols = grid[0].length;
    const visited = [];
    const distances = Array(rows).fill(null).map(() => Array(cols).fill(Infinity));
    const parents = Array(rows).fill(null).map(() => Array(cols).fill(null));
    const queue = [];
    
    distances[start[0]][start[1]] = 0;
    queue.push({ pos: start, dist: 0 });
    
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    while (queue.length > 0) {
        queue.sort((a, b) => a.dist - b.dist);
        const current = queue.shift();
        const [row, col] = current.pos;
        
        if (visited.some(v => v[0] === row && v[1] === col)) continue;
        
        visited.push([row, col]);
        
        if (row === end[0] && col === end[1]) break;
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols && 
                grid[newRow][newCol] === 0) {
                const newDist = distances[row][col] + 1;
                
                if (newDist < distances[newRow][newCol]) {
                    distances[newRow][newCol] = newDist;
                    parents[newRow][newCol] = [row, col];
                    queue.push({ pos: [newRow, newCol], dist: newDist });
                }
            }
        }
    }
    
    // Reconstruire le chemin
    const path = [];
    let current = end;
    while (current && !(current[0] === start[0] && current[1] === start[1])) {
        path.unshift(current);
        current = parents[current[0]][current[1]];
    }
    if (current) path.unshift(start);
    
    return { visited, path };
}

// Implémentation simple de A*
function astar(grid, start, end) {
    const rows = grid.length;
    const cols = grid[0].length;
    const visited = [];
    const gScores = Array(rows).fill(null).map(() => Array(cols).fill(Infinity));
    const fScores = Array(rows).fill(null).map(() => Array(cols).fill(Infinity));
    const parents = Array(rows).fill(null).map(() => Array(cols).fill(null));
    const queue = [];
    
    const heuristic = (pos) => {
        return Math.abs(pos[0] - end[0]) + Math.abs(pos[1] - end[1]);
    };
    
    gScores[start[0]][start[1]] = 0;
    fScores[start[0]][start[1]] = heuristic(start);
    queue.push({ pos: start, f: fScores[start[0]][start[1]] });
    
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    while (queue.length > 0) {
        queue.sort((a, b) => a.f - b.f);
        const current = queue.shift();
        const [row, col] = current.pos;
        
        if (visited.some(v => v[0] === row && v[1] === col)) continue;
        
        visited.push([row, col]);
        
        if (row === end[0] && col === end[1]) break;
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols && 
                grid[newRow][newCol] === 0 && 
                !visited.some(v => v[0] === newRow && v[1] === newCol)) {
                
                const tentativeG = gScores[row][col] + 1;
                
                if (tentativeG < gScores[newRow][newCol]) {
                    parents[newRow][newCol] = [row, col];
                    gScores[newRow][newCol] = tentativeG;
                    fScores[newRow][newCol] = tentativeG + heuristic([newRow, newCol]);
                    queue.push({ pos: [newRow, newCol], f: fScores[newRow][newCol] });
                }
            }
        }
    }
    
    // Reconstruire le chemin
    const path = [];
    let current = end;
    while (current && !(current[0] === start[0] && current[1] === start[1])) {
        path.unshift(current);
        current = parents[current[0]][current[1]];
    }
    if (current) path.unshift(start);
    
    return { visited, path };
}

app.get('/health', (req, res) => {
    res.json({ status: 'healthy', service: 'Pathfinding Visualizer API' });
});

app.get('/', (req, res) => {
    res.json({ 
        message: 'Pathfinding Visualizer API',
        version: '1.0.0 (Node.js)',
        endpoints: [
            { path: '/health', method: 'GET' },
            { path: '/pathfinding', method: 'POST' }
        ]
    });
});

app.post('/pathfinding', (req, res) => {
    const startTime = Date.now();
    const { algorithm, grid, start, end } = req.body;
    
    let result;
    if (algorithm === 'dijkstra') {
        result = dijkstra(grid, start, end);
    } else if (algorithm === 'astar') {
        result = astar(grid, start, end);
    } else {
        return res.status(400).json({ error: 'Algorithme invalide' });
    }
    
    const executionTime = (Date.now() - startTime) / 1000;
    
    res.json({
        visited: result.visited,
        path: result.path,
        stats: {
            nodesVisited: result.visited.length,
            pathLength: result.path.length,
            executionTime: executionTime,
            pathFound: result.path.length > 0
        },
        algorithm: algorithm === 'dijkstra' ? 'Dijkstra' : 'A*'
    });
});

app.listen(PORT, () => {
    console.log('====================================================');
    console.log('   Pathfinding Visualizer - Backend Node.js');
    console.log('   Algorithmes: Dijkstra & A*');
    console.log('====================================================');
    console.log('');
    console.log('[!] Serveur demarre sur http://localhost:' + PORT);
    console.log('[*] Endpoints disponibles:');
    console.log('   GET  http://localhost:' + PORT + '/');
    console.log('   GET  http://localhost:' + PORT + '/health');
    console.log('   POST http://localhost:' + PORT + '/pathfinding');
    console.log('');
    console.log('Appuyez sur Ctrl+C pour arreter le serveur');
    console.log('');
});