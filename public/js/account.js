async function loadAccount() {

    const response =
        await fetch("/account");

    const account =
        await response.json();

    document.getElementById(
        "accUsername"
    ).textContent =
        account.username;

    document.getElementById(
        "accWins"
    ).textContent =
        account.wins;

    document.getElementById(
        "accLosses"
    ).textContent =
        account.losses;

    document.getElementById(
        "accCurrency"
    ).textContent =
        account.currency;

    document.getElementById(
        "accFleet"
    ).textContent =
        account.fleetTheme;

    const rankResponse =
        await fetch(
            "/leaderboard"
        );

    const leaderboard =
        await rankResponse.json();

    const rank =
        leaderboard.findIndex(
            player =>
                player.username ===
                account.username
        ) + 1;

    document.getElementById(
        "accRank"
    ).textContent =
        rank;
}

loadAccount();
