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

let url =
(
location.protocol === "https:"
?
"wss://"
:
"ws://"
)
+
location.host;

const websocket =
    new WebSocket(url);

function createBoard(
    container
){

    container.innerHTML = "";

    for(
        let row=0;
        row<10;
        row++
    ){

        for(
            let col=0;
            col<10;
            col++
        ){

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

            container.appendChild(
                cell
            );

        }

    }

}

createBoard(
    playerBoard
);

createBoard(
    enemyBoard
);

websocket.onmessage =
(event) => {

    const msg =
        JSON.parse(
            event.data
        );

    if(
        msg.type ===
        "status"
    ){

        if(
            msg.players >= 2
        ){

            connectionStatus.textContent =
                "Opponent Found";

            gameStatus.textContent =
                "Battle Started";

        }
        else{

            connectionStatus.textContent =
            "Waiting For Opponent";

        }

    }

    if(
        msg.type ===
        "disconnect"
    ){

        alert(
            "Opponent disconnected."
        );

        gameStatus.textContent =
            "Battle Interrupted";

    }

};

document.getElementById(
    "forfeitBtn"
).addEventListener(
    "click",
    async ()=>{

        await fetch(
            "/recordForfeit",
            {
                method:"POST"
            }
        );

        location.href =
            "menu.html";

    }
);
