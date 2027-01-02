# Path Lab — Interactive Pathfinding Visualizer

[Open the live demo](https://muhammadsharjeelantal.github.io/daily-projects/projects/2027-01-02-path-lab/).

A buildless, original browser tool to investigate graph-search algorithms. Draw a map, animate a search, and compare the results on the same terrain.

## Features
- Breadth-first search (FIFO queue), Dijkstra (min-heap priority queue), and A* (min-heap with Manhattan-distance heuristic).
- Five editable presets: weighted shortcut, maze, tiny worked example, no-route, and blank canvas.
- Draw walls, mud (cost 5), water (cost 9), erase terrain (cost 1), and reposition start/goal.
- Run, pause/resume, single-step, adjust animation speed, and compare visited nodes, route moves and total cost.
- Four-neighbor movement, entry costs excluding the start tile, and distinct start and goal.
- Mobile-friendly layout, pointer/touch editing, normal keyboard controls and arrow-key grid navigation, reduced-motion support, and local map saving.

## Learn the difference
In the Tiny 2 × 3 example, the top-middle tile costs 9 and all other cells cost 1. BFS selects the direct path (2 moves, cost 10). Dijkstra and A* choose the detour (4 moves, cost 4). BFS guarantees fewest moves, not cheapest weighted path. With positive costs, Dijkstra guarantees minimum cost; A* uses Manhattan distance times the minimum possible step cost of 1.

## Run
Open index.html in a modern browser. No package installation, API, backend, subscriptions, assets or login required.

## Tests
Run `node tests.cjs` to validate all five presets, 100 deterministic random weighted maps, route validity, A* / Dijkstra agreement, BFS move optimality, map editing and persistence.

Browser validation: desktop weighted and tiny comparison, step/resume, pause, blocked route handling, keyboard grid editing, persistence after reload, and 390 px mobile-view map editing and playback. Automated engine tests passed 1,605 assertions.
