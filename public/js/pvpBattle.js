const BOARD_SIZE = 10;

const playerBoard =
    document.getElementById(
        "playerBoard"
    );

const enemyBoard =
    document.getElementById(
        "enemyBoard"
    );

const connectionStatus =
    document.getElementById(
        "connectionStatus"
    );

const gameStatus =
    document.getElementById(
        "gameStatus"
    );

let myTurn = false;
let gameStarted = false;

let playerGrid = [];

const ships = [5, 4, 3, 3, 2];

let url =
(
    location.protocol === "https:"
    ? "wss://"
    : "ws://"
)
+
location.host;

const websocket =
    new WebSocket(url);

function createEmptyBoard() {

    return Array.from(
        { length: BOARD_SIZE },
        () => Array(
            BOARD_SIZE
        ).fill(0)
    );

}

function placeShips(grid) {

    ships.forEach(length => {

        let placed = false;

        while (!placed) {

            const horizontal =
                Math.random() < 0.5;

            const row =
                Math.floor(
                    Math.random() * 10
                );

            const col =
                Math.floor(
                    Math.random() * 10
                );

            let valid = true;

            for (
                let i = 0;
                i < length;
                i++
            ) {

                const r =
                    row +
                    (horizontal ? 0 : i);

                const c =
                    col +
                    (horizontal ? i : 0);

                if (
                    r >= 10 ||
                    c >= 10 ||
                    grid[r][c] !== 0
                ) {

                    valid = false;
                    break;

                }

            }

            if (valid) {

                for (
                    let i = 0;
                    i < length;
                    i++
                ) {

                    const r =
                        row +
                        (horizontal ? 0 : i);

                    const c =
                        col +
                        (horizontal ? i : 0);

                    grid[r][c] = 1;

                }

                placed = true;

            }

        }

    });

}

function attackEnemy(event) {

    if (!gameStarted) {
        return;
    }

    if (!myTurn) {
        return;
    }

    const row =
        Number(
            event.target.dataset.row
        );

    const col =
        Number(
            event.target.dataset.col
        );

    if (
        event.target.classList.contains(
            "hit"
        ) ||
        event.target.classList.contains(
            "miss"
        )
    ) {
        return;
    }

    websocket.send(
        JSON.stringify({
            type: "attack",
            row,
            col
        })
    );

    myTurn = false;

    gameStatus.textContent =
        "Opponent Turn";

}

function createBoard(
    container,
    clickable = false
) {

    container.innerHTML = "";

    for (
        let row = 0;
        row < BOARD_SIZE;
        row++
    ) {

        for (
            let col = 0;
            col < BOARD_SIZE;
            col++
        ) {

            const cell =
                document.createElement(
                    "div"
                );

            cell.classList.add(
                "cell"
            );

            cell.dataset.row =
                row;

            cell.dataset.col =
                col;

            if (
                !clickable &&
                playerGrid[row][col] === 1
            ) {

                cell.classList.add(
                    "ship"
                );

            }

            if (clickable) {

                cell.addEventListener(
                    "click",
                    attackEnemy
                );

            }

            container.appendChild(
                cell
            );

        }

    }

}

function remainingShips() {

    let count = 0;

    playerGrid.forEach(
        row =>
            row.forEach(
                cell => {

                    if (
                        cell === 1
                    ) {

                        count++;

                    }

                }
            )
    );

    return count;

}

playerGrid =
    createEmptyBoard();

placeShips(
    playerGrid
);

createBoard(
    playerBoard,
    false
);

createBoard(
    enemyBoard,
    true
);

websocket.onmessage =
(event) => {

    const msg =
        JSON.parse(
            event.data
        );

    if (
        msg.type === "status"
    ) {

        if (
            msg.players >= 2
        ) {

            connectionStatus.textContent =
                "Opponent Found";

            gameStarted = true;

myTurn = msg.first;

gameStatus.textContent =
    myTurn
        ? "Your Turn"
        : "Opponent Turn";

        }
        else {

            connectionStatus.textContent =
                "Waiting For Opponent";

        }

    }

    if (
        msg.type === "disconnect"
    ) {

        alert(
            "Opponent disconnected."
        );

        gameStatus.textContent =
            "Battle Interrupted";

        gameStarted = false;

    }
    
if (
    msg.type === "forfeit"
) {

    alert(
        "Opponent forfeited."
    );

    gameStatus.textContent =
        "YOU WIN";

    gameStarted = false;

    fetch(
        "/recordWin",
        {
            method: "POST"
        }
    );

}

    if (
    msg.type === "victory"
) {

    gameStatus.textContent =
        "YOU WIN";

    gameStarted = false;

    fetch(
        "/recordWin",
        {
            method: "POST"
        }
    );

}
    
    if (
        msg.type === "attack"
    ) {

        const row =
            msg.row;

        const col =
            msg.col;

        const index =
            row * BOARD_SIZE + col;

        const cell =
            playerBoard.children[
                index
            ];

        let hit = false;

        if (
            playerGrid[row][col] === 1
        ) {

            hit = true;

            playerGrid[row][col] = 2;

            cell.classList.add(
                "hit"
            );

        }
        else {

            cell.classList.add(
                "miss"
            );

        }

        websocket.send(
            JSON.stringify({
                type:
                    "attackResult",
                row,
                col,
                hit
            })
        );

        if (
    remainingShips() === 0
) {

    gameStatus.textContent =
        "YOU LOSE";

    gameStarted = false;

    fetch(
        "/recordLoss",
        {
            method: "POST"
        }
    );

    websocket.send(
        JSON.stringify({
            type: "victory"
        })
    );

}
        else {

            myTurn = true;

            gameStatus.textContent =
                "Your Turn";

        }

    }

    if (
        msg.type === "attackResult"
    ) {

        const index =
            msg.row *
            BOARD_SIZE +
            msg.col;

        const cell =
            enemyBoard.children[
                index
            ];

        if (
            msg.hit
        ) {

            cell.classList.add(
                "hit"
            );

        }
        else {

            cell.classList.add(
                "miss"
            );

        }

    }

};

websocket.onclose = () => {

    gameStatus.textContent =
        "Connection Lost";

    alert(
        "Match Interrupted"
    );

};

document.getElementById(
    "forfeitBtn"
).addEventListener(
    "click",
    async () => {

        websocket.send(
            JSON.stringify({
                type: "forfeit"
            })
        );

        await fetch(
            "/recordForfeit",
            {
                method: "POST"
            }
        );

        location.href =
            "menu.html";

    }
);
