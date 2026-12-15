async function loadStore() {

    const accountResponse =
        await fetch("/account");

    const account =
        await accountResponse.json();

    document.getElementById(
        "currencyDisplay"
    ).textContent =
        account.currency;

    const itemResponse =
        await fetch(
            "/storeItems"
        );

    const items =
        await itemResponse.json();

    const container =
        document.getElementById(
            "storeItems"
        );

    container.innerHTML = "";

    items.forEach(item => {

        const div =
            document.createElement(
                "div"
            );

        div.innerHTML = `
            <h3>${item.name}</h3>
            <p>${item.price} Currency</p>
            <button>
                Buy
            </button>
        `;

        div.querySelector(
            "button"
        ).addEventListener(
            "click",
            async () => {

                const response =
                    await fetch(
                        "/buyItem",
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

                const result =
                    await response.json();

                if (
                    result.success
                ) {

                    alert(
                        "Purchased!"
                    );

                    loadStore();

                }
                else {

                    alert(
                        result.message
                    );

                }

            }
        );

        container.appendChild(
            div
        );

    });

}

loadStore();
