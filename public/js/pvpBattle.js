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

    websocket.send(
        JSON.stringify({
            type: "attack",
            row,
            col
        })
    );

    event.target.classList.add(
        "miss"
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

            gameStatus.textContent =
                "Battle Started";

            gameStarted = true;

            myTurn = true;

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
        msg.type === "attack"
    ) {

        gameStatus.textContent =
            "You Were Attacked";

        const index =
            msg.row * BOARD_SIZE +
            msg.col;

        const cell =
            playerBoard.children[
                index
            ];

        cell.classList.add(
            "hit"
        );

        websocket.send(
            JSON.stringify({
                type:
                    "attackResult",
                row: msg.row,
                col: msg.col
            })
        );

        myTurn = true;

        gameStatus.textContent =
            "Your Turn";

    }

    if (
        msg.type === "attackResult"
    ) {

        const index =
            msg.row * BOARD_SIZE +
            msg.col;

        const cell =
            enemyBoard.children[
                index
            ];

        cell.classList.remove(
            "miss"
        );

        cell.classList.add(
            "hit"
        );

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
