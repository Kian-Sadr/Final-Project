const BOARD_SIZE = 10;

const playerBoard =
    document.getElementById(
        "playerBoard"
    );

const computerBoard =
    document.getElementById(
        "computerBoard"
    );

const gameStatus =
    document.getElementById(
        "gameStatus"
    );

let playerGrid = [];
let computerGrid = [];

let gameOver = false;
