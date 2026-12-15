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

function createEmptyBoard() {
    return Array.from(
        { length: BOARD_SIZE },
        () => Array(BOARD_SIZE).fill(0)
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
                    (horizontal
                        ? 0
                        : i);

                const c =
                    col +
                    (horizontal
                        ? i
                        : 0);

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
                        (horizontal
                            ? 0
                            : i);

                    const c =
                        col +
                        (horizontal
                            ? i
                            : 0);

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
        row < 10;
        row++
    ) {

        for (
            let col = 0;
            col < 10;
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

function attackCell(event) {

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

    } else {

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

    checkVictory();

}

function computerTurn() {

    let row;
    let col;

    do {

        row = Math.floor(
            Math.random() * 10
        );

        col = Math.floor(
            Math.random() * 10
        );

    } while (
        playerGrid[row][col] === 2 ||
        playerGrid[row][col] === 3
    );

    const index =
        row * 10 + col;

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

    } else {

        playerGrid[row][col] = 3;

        cell.classList.add(
            "miss"
        );

    }

    checkVictory();

}

function countShips(grid) {

    let total = 0;

    grid.forEach(row => {

        row.forEach(cell => {

            if (cell === 1) {
                total++;
            }

        });

    });

    return total;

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

        await fetch(
            "/recordWin",
            {
                method: "POST"
            }
        );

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

        await fetch(
            "/recordLoss",
            {
                method: "POST"
            }
        );

    }

}
playerGrid =
    createEmptyBoard();

computerGrid =
    createEmptyBoard();

placeShips(playerGrid);

placeShips(computerGrid);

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
