
const BOARD_SIZE = 10;

const playerBoard = document.getElementById("playerBoard");
const enemyBoard = document.getElementById("enemyBoard");
const connectionStatus = document.getElementById("connectionStatus");
const gameStatus = document.getElementById("gameStatus");

let myTurn = false;
let gameStarted = false;
let playerGrid = [];

const ships = [5, 4, 3, 3, 2];

const url =
    (location.protocol === "https:" ? "wss://" : "ws://") +
    location.host;

const websocket = new WebSocket(url);

// Create an empty 10x10 board.
function createEmptyBoard() {
    return Array.from(
        { length: BOARD_SIZE },
        () => Array(BOARD_SIZE).fill(0)
    );
}

// Randomly place ships without overlapping or leaving the board.
function placeShips(grid) {
    ships.forEach((shipLength) => {
        let placed = false;

        while (!placed) {
            const horizontal = Math.random() < 0.5;

            const row = Math.floor(Math.random() * BOARD_SIZE);
            const col = Math.floor(Math.random() * BOARD_SIZE);

            // Check whether the ship fits on the board.
            if (
                horizontal &&
                col + shipLength > BOARD_SIZE
            ) {
                continue;
            }

            if (
                !horizontal &&
                row + shipLength > BOARD_SIZE
            ) {
                continue;
            }

            // Check whether every cell the ship would occupy is empty.
            let canPlace = true;

            for (let i = 0; i < shipLength; i++) {
                const shipRow = horizontal ? row : row + i;
                const shipCol = horizontal ? col + i : col;

                if (grid[shipRow][shipCol] !== 0) {
                    canPlace = false;
                    break;
                }
            }

            if (!canPlace) {
                continue;
            }

            // Place the ship.
            for (let i = 0; i < shipLength; i++) {
                const shipRow = horizontal ? row : row + i;
                const shipCol = horizontal ? col + i : col;

                grid[shipRow][shipCol] = 1;
            }

            placed = true;
        }
    });
}

// Handle a click on the opponent's board.
function attackEnemy(event) {
    if (!gameStarted) {
        return;
    }

    if (!myTurn) {
        return;
    }

    const row = Number(event.currentTarget.dataset.row);
    const col = Number(event.currentTarget.dataset.col);

    // Do not allow attacking a cell that was already targeted.
    if (
        event.currentTarget.classList.contains("hit") ||
        event.currentTarget.classList.contains("miss")
    ) {
        return;
    }

    // Only send messages while the WebSocket is connected.
    if (websocket.readyState !== WebSocket.OPEN) {
        return;
    }

    websocket.send(
        JSON.stringify({
            type: "attack",
            row,
            col
        })
    );

    // Wait for the opponent's board to report the result.
    myTurn = false;
    gameStatus.textContent = "Opponent Turn";
}

// Create the visible board and its cells.

function createBoard(container, clickable = false) {
    container.innerHTML = "";

    for (let row = 0; row < BOARD_SIZE; row++) {
        for (let col = 0; col < BOARD_SIZE; col++) {
            const cell = document.createElement("div");

            cell.classList.add("cell");

            cell.dataset.row = row;
            cell.dataset.col = col;

            if (!clickable && playerGrid[row][col] === 1) {
                cell.classList.add("ship");
            }

            if (clickable) {
                cell.addEventListener("click", attackEnemy);
            }

            container.appendChild(cell);
        }
    }
}


// Count ship cells that have not been hit.
function remainingShips() {
    let count = 0;

    playerGrid.forEach((row) => {
        row.forEach((cell) => {
            if (cell === 1) {
                count++;
            }
        });
    });

    return count;
}


async function applyInventoryCosmetics() {
    try {
        const response = await fetch("/account");

        if (!response.ok) {
            throw new Error("Could not load account.");
        }

        const user = await response.json();
        const inventory = user.inventory || [];

        playerBoard.classList.remove(
            "blueTheme",
            "redTheme",
            "goldenFleet"
        );

        const activeItems = inventory.filter(item => item.active);

        activeItems.forEach(item => {
            switch (item.name) {
                case "Blue Theme":
                    playerBoard.classList.add("blueTheme");
                    break;

                case "Red Theme":
                    playerBoard.classList.add("redTheme");
                    break;

                case "Golden Fleet":
                    playerBoard.classList.add("goldenFleet");
                    break;
            }
        });
    } catch (error) {
        console.error("Error applying inventory cosmetics:", error);
    }
}


// Set up this player's board and the opponent's board.
playerGrid = createEmptyBoard();
placeShips(playerGrid);

createBoard(playerBoard, false);
createBoard(enemyBoard, true);

applyInventoryCosmetics();

// Handle messages received from the server and opponent.
websocket.onmessage = (event) => {
    const msg = JSON.parse(event.data);

    // Matchmaking and initial turn assignment.
    if (msg.type === "status") {
        if (msg.players >= 2) {
            connectionStatus.textContent = "Opponent Found";

            gameStarted = true;
            myTurn = msg.first;

            gameStatus.textContent = myTurn
                ? "Your Turn"
                : "Opponent Turn";
        } else {
            connectionStatus.textContent = "Waiting For Opponent";
        }
    }

    // Opponent disconnected.
    if (msg.type === "disconnect") {
        alert("Opponent disconnected.");

        gameStatus.textContent = "Battle Interrupted";
        gameStarted = false;
        myTurn = false;
    }

    // Opponent forfeited.
    if (msg.type === "forfeit") {
        alert("Opponent forfeited.");

        gameStatus.textContent = "YOU WIN";
        gameStarted = false;
        myTurn = false;

        fetch("/recordWin", {
            method: "POST"
        });
    }

    // Opponent has sunk all your ships.
    if (msg.type === "victory") {
        gameStatus.textContent = "YOU WIN";

        gameStarted = false;
        myTurn = false;

        fetch("/recordWin", {
            method: "POST"
        });
    }

    // An attack has been made against your board.
    if (msg.type === "attack") {
        const row = msg.row;
        const col = msg.col;

        // Validate incoming coordinates.
        if (
            !Number.isInteger(row) ||
            !Number.isInteger(col) ||
            row < 0 ||
            row >= BOARD_SIZE ||
            col < 0 ||
            col >= BOARD_SIZE
        ) {
            return;
        }

        // Ignore attacks after the game has ended.
        if (!gameStarted) {
            return;
        }

        const index = row * BOARD_SIZE + col;
        const cell = playerBoard.children[index];

        // Prevent duplicate attacks from being processed.
        if (
            playerGrid[row][col] === 2 ||
            cell.classList.contains("miss")
        ) {
            return;
        }

        let hit = false;

        if (playerGrid[row][col] === 1) {
            hit = true;

            // Mark the ship cell as hit.
            playerGrid[row][col] = 2;
            cell.classList.add("hit");
        } else {
            // Mark the attack as a miss.
            cell.classList.add("miss");
        }

        // Report the result to the attacker.
        if (websocket.readyState === WebSocket.OPEN) {
            websocket.send(
                JSON.stringify({
                    type: "attackResult",
                    row,
                    col,
                    hit
                })
            );
        }

        // Check whether all your ships have been sunk.
        if (remainingShips() === 0) {
            gameStatus.textContent = "YOU LOSE";

            gameStarted = false;
            myTurn = false;

            fetch("/recordLoss", {
                method: "POST"
            });

            if (websocket.readyState === WebSocket.OPEN) {
                websocket.send(
                    JSON.stringify({
                        type: "victory"
                    })
                );
            }

            return;
        }

        // FIX: In Battleship, the attacker keeps their turn on a hit.
        // Therefore, the defender gets a turn only when the attack misses.
        myTurn = !hit;

        gameStatus.textContent = myTurn
            ? "Your Turn"
            : "Opponent Turn";
    }

    // The result of an attack you made against your opponent.
    if (msg.type === "attackResult") {
        const row = msg.row;
        const col = msg.col;

        // Validate incoming coordinates.
        if (
            !Number.isInteger(row) ||
            !Number.isInteger(col) ||
            row < 0 ||
            row >= BOARD_SIZE ||
            col < 0 ||
            col >= BOARD_SIZE
        ) {
            return;
        }

        const index = row * BOARD_SIZE + col;
        const cell = enemyBoard.children[index];

        if (!cell) {
            return;
        }

        if (msg.hit) {
            cell.classList.add("hit");

            // FIX: A successful hit means you shoot again.
            myTurn = true;
            gameStatus.textContent = "Your Turn";
        } else {
            cell.classList.add("miss");

            // A miss passes the turn to your opponent.
            myTurn = false;
            gameStatus.textContent = "Opponent Turn";
        }
    }
};

// Handle a lost WebSocket connection.
websocket.onclose = () => {
    gameStarted = false;
    myTurn = false;

    gameStatus.textContent = "Connection Lost";

    alert("Match Interrupted");
};

// Handle forfeiting the match.
document.getElementById("forfeitBtn").addEventListener(
    "click",
    async () => {
        if (websocket.readyState === WebSocket.OPEN) {
            websocket.send(
                JSON.stringify({
                    type: "forfeit"
                })
            );
        }

        await fetch("/recordForfeit", {
            method: "POST"
        });

        location.href = "menu.html";
    }
);
