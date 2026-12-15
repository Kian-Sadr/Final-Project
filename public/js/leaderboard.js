async function loadLeaderboard() {

    const response =
        await fetch(
            "/leaderboard"
        );

    const leaderboard =
        await response.json();

    const tbody =
        document.querySelector(
            "#leaderboardTable tbody"
        );

    tbody.innerHTML = "";

    leaderboard.forEach(
        player => {

            const row =
                document.createElement(
                    "tr"
                );

            row.innerHTML = `
                <td>${player.rank}</td>
                <td>${player.username}</td>
                <td>${player.wins}</td>
            `;

            tbody.appendChild(
                row
            );

        }
    );

}

loadLeaderboard();
