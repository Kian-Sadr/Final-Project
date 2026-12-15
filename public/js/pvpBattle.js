let url =
(
location.protocol ===
"https:"
?
"wss://"
:
"ws://"
)
+
location.host;

const websocket =
    new WebSocket(url);

const statusText =
    document.getElementById(
        "connectionStatus"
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

            statusText.textContent =
                "Opponent Found";

        }
        else {

            statusText.textContent =
                "Waiting For Opponent";

        }

    }

    if (
        msg.type ===
        "disconnect"
    ) {

        alert(
            "Opponent disconnected."
        );

        statusText.textContent =
            "Opponent disconnected";

    }

};
