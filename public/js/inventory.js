async function loadInventory() {

    const response =
        await fetch(
            "/account"
        );

    const account =
        await response.json();

    const container =
        document.getElementById(
            "inventoryItems"
        );

    container.innerHTML = "";

    if (
        account.inventory.length === 0
    ) {

        container.innerHTML =
            "<p>No items owned.</p>";

        return;
    }

    account.inventory.forEach(
        item => {

            const div =
                document.createElement(
                    "div"
                );

            div.textContent =
                item.name;

            container.appendChild(
                div
            );

        }
    );

}

loadInventory();
