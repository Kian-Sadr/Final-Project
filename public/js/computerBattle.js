const BOARD_SIZE = 10;

const playerBoard =
    document.getElementById("playerBoard");

const computerBoard =
    document.getElementById("computerBoard");

const gameStatus =
    document.getElementById("gameStatus");

let playerGrid = [];
let computerGrid = [];

let gameOver = false;

const ships = [5, 4, 3, 3, 2];

async function loadTheme() {

    try {

        const response =
            await fetch("/account");

        const account =
            await response.json();

        if (!account.inventory) {
            return;
        }

        const blueTheme =
            account.inventory.find(
                item =>
                    item.name === "Blue Theme" &&
                    item.active
            );

        const redTheme =
            account.inventory.find(
                item =>
                    item.name === "Red Theme" &&
                    item.active
            );

        if (blueTheme) {
            document.body.classList.add(
                "blueTheme"
            );
        }

        if (redTheme) {
            document.body.classList.add(
                "redTheme"
            );
        }

    }
    catch (error) {

        console.log(
            "Theme load failed"
        );

    }

}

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

function drawBoard(
    container,
    grid,
    clickable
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
                grid[row][col] === 1
            ) {

                cell.classList.add(
                    "ship"
                );

            }

            if (clickable) {

                cell.addEventListener(
                    "click",
                    attackCell
                );

            }

            container.appendChild(
                cell
            );

        }

    }

}

async function attackCell(event) {

    if (gameOver) {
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
        computerGrid[row][col] === 2 ||
        computerGrid[row][col] === 3
    ) {
        return;
    }

    if (
        computerGrid[row][col] === 1
    ) {

        computerGrid[row][col] = 2;

        event.target.classList.add(
            "hit"
        );

        gameStatus.textContent =
            "Hit!";

    }
    else {

        computerGrid[row][col] = 3;

        event.target.classList.add(
            "miss"
        );

        gameStatus.textContent =
            "Miss!";

        setTimeout(
            computerTurn,
            500
        );

    }

    await checkVictory();

}

async function computerTurn() {

    if (gameOver) {
        return;
    }

    let row;
    let col;

    do {

        row =
            Math.floor(
                Math.random() * 10
            );

        col =
            Math.floor(
                Math.random() * 10
            );

    }
    while (
        playerGrid[row][col] === 2 ||
        playerGrid[row][col] === 3
    );

    const index =
        row * BOARD_SIZE + col;

    const cell =
        playerBoard.children[
            index
        ];

    if (
        playerGrid[row][col] === 1
    ) {

        playerGrid[row][col] = 2;

        cell.classList.add(
            "hit"
        );

    }
    else {

        playerGrid[row][col] = 3;

        cell.classList.add(
            "miss"
        );

    }

    await checkVictory();

}

function countShips(grid) {

    let remaining = 0;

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

            if (
                grid[row][col] === 1
            ) {

                remaining++;

            }

        }

    }

    return remaining;

}

async function checkVictory() {

    if (
        countShips(
            computerGrid
        ) === 0
    ) {

        gameStatus.textContent =
            "YOU WIN";

        gameOver = true;

        try {

            await fetch(
                "/recordWin",
                {
                    method: "POST"
                }
            );

        }
        catch (error) {

            console.log(
                error
            );

        }

        return;
    }

    if (
        countShips(
            playerGrid
        ) === 0
    ) {

        gameStatus.textContent =
            "YOU LOSE";

        gameOver = true;

        try {

            await fetch(
                "/recordLoss",
                {
                    method: "POST"
                }
            );

        }
        catch (error) {

            console.log(
                error
            );

        }

    }

}

async function initializeGame() {

    await loadTheme();

    playerGrid =
        createEmptyBoard();

    computerGrid =
        createEmptyBoard();

    placeShips(
        playerGrid
    );

    placeShips(
        computerGrid
    );

    drawBoard(
        playerBoard,
        playerGrid,
        false
    );

    drawBoard(
        computerBoard,
        computerGrid,
        true
    );

}

initializeGame();
