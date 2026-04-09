let goal = [1,2,3,4,5,6,7,8,0];
let state = [1,2,3,4,0,6,7,5,8];

// 🎨 Render Grid
function render() {
    let grid = document.getElementById("grid");
    grid.innerHTML = "";

    state.forEach((num, i) => {
        let div = document.createElement("div");
        div.className = "tile";

        if (num === 0) {
            div.classList.add("empty");
        } else {
            div.innerText = num;
            div.onclick = () => move(i);
        }

        grid.appendChild(div);
    });
}

// 🎮 Move Tile
function move(i) {
    let empty = state.indexOf(0);

    let valid = [
        empty - 1, empty + 1,
        empty - 3, empty + 3
    ];

    if (valid.includes(i)) {
        [state[i], state[empty]] = [state[empty], state[i]];
        render();
    }
}

// 🔀 Check solvability
function isSolvable(s) {
    let inv = 0;
    let arr = s.filter(x => x !== 0);

    for (let i = 0; i < arr.length; i++) {
        for (let j = i+1; j < arr.length; j++) {
            if (arr[i] > arr[j]) inv++;
        }
    }

    return inv % 2 === 0;
}

// 🔀 Shuffle
function shuffle() {
    do {
        state = [...goal].sort(() => Math.random() - 0.5);
    } while (!isSolvable(state));

    render();
    document.getElementById("status").innerText = "";
}

// 📏 Heuristic 1: Misplaced
function misplaced(s) {
    let count = 0;
    for (let i = 0; i < 9; i++) {
        if (s[i] !== 0 && s[i] !== goal[i]) count++;
    }
    return count;
}

// 📏 Heuristic 2: Manhattan
function manhattan(s) {
    let dist = 0;

    for (let i = 0; i < 9; i++) {
        if (s[i] !== 0) {
            let x1 = Math.floor(i/3);
            let y1 = i%3;

            let idx = goal.indexOf(s[i]);
            let x2 = Math.floor(idx/3);
            let y2 = idx%3;

            dist += Math.abs(x1-x2) + Math.abs(y1-y2);
        }
    }

    return dist;
}

// 🔄 Neighbors
function getNeighbors(s) {
    let res = [];
    let i = s.indexOf(0);

    let moves = [
        [i-1, i%3 !== 0],
        [i+1, i%3 !== 2],
        [i-3, i >= 3],
        [i+3, i < 6]
    ];

    for (let [pos, valid] of moves) {
        if (valid) {
            let newS = [...s];
            [newS[i], newS[pos]] = [newS[pos], newS[i]];
            res.push(newS);
        }
    }

    return res;
}

// ⭐ A* Algorithm
function aStar(start, heuristic) {
    let open = [];
    let visited = new Set();

    open.push({
        state: start,
        g: 0,
        f: heuristic(start),
        path: []
    });

    let nodes = 0;

    while (open.length > 0) {
        open.sort((a,b) => a.f - b.f);
        let current = open.shift();

        let key = current.state.toString();

        if (visited.has(key)) continue;
        visited.add(key);

        nodes++;

        if (key === goal.toString()) {
            return {path: current.path, nodes};
        }

        for (let n of getNeighbors(current.state)) {
            open.push({
                state: n,
                g: current.g + 1,
                f: current.g + 1 + heuristic(n),
                path: [...current.path, n]
            });
        }
    }

    return null;
}

// 🎞️ Animate
function animate(path) {
    showSteps(path); // show all steps

    let i = 0;

    let interval = setInterval(() => {
        if (i >= path.length) {
            clearInterval(interval);
            return;
        }

        state = path[i];
        render();

        // Highlight current step
        let allSteps = document.querySelectorAll(".step");
        allSteps.forEach(s => s.classList.remove("active-step"));

        let currentStep = document.getElementById("step-" + i);
        if (currentStep) currentStep.classList.add("active-step");

        i++;
    }, 500);
}
// 🚀 Solve
function solve(type) {
    let h = type === "manhattan" ? manhattan : misplaced;

    let result = aStar([...state], h);

    if (!result) {
        document.getElementById("status").innerText = "❌ No Solution";
        return;
    }

    animate(result.path);

    document.getElementById("status").innerText =
        `Solved! Nodes: ${result.nodes}`;
}

// 📊 Compare
function compare() {
    let r1 = aStar([...state], misplaced);
    let r2 = aStar([...state], manhattan);

    document.getElementById("status").innerText =
        `Misplaced: ${r1.nodes} | Manhattan: ${r2.nodes}`;
}

function showSteps(path) {
    let stepsDiv = document.getElementById("steps");
    stepsDiv.innerHTML = "";

    path.forEach((step, index) => {
        let div = document.createElement("div");
        div.className = "step";
        div.id = "step-" + index;

       div.innerText =
`Step ${index + 1}
${step.slice(0,3).join(" ")}
${step.slice(3,6).join(" ")}
${step.slice(6,9).join(" ")}`;

        stepsDiv.appendChild(div);
    });
}
render();