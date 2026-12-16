async function loadInventory() {

    const response =
        await fetch("/account");

    const user =
        await response.json();

    const container =
        document.getElementById(
            "inventoryItems"
        );

    container.innerHTML = "";

    if (
        user.inventory.length === 0
    ) {

        container.innerHTML =
            "<p>No items owned.</p>";

        return;

    }

    user.inventory.forEach(
        item => {

            const div =
                document.createElement(
                    "div"
                );

            div.innerHTML = `
                <h3>${item.name}</h3>
                <p>
                    ${
                        item.active
                        ?
                        "Enabled"
                        :
                        "Disabled"
                    }
                </p>

                <button>
                    Toggle
                </button>
            `;

            div.querySelector(
                "button"
            ).addEventListener(
                "click",
                async () => {

                    await fetch(
                        "/toggleItem",
                        {
                            method:
                                "POST",

                            headers:{
                                "Content-Type":
                                "application/json"
                            },

                            body:
                            JSON.stringify({
                                itemName:
                                item.name
                            })
                        }
                    );

                    loadInventory();

                }
            );

            container.appendChild(
                div
            );

        }
    );

}

loadInventory();
