async function loadStore() {

    const response =
        await fetch(
            "/account"
        );

    const account =
        await response.json();

    document.getElementById(
        "currencyDisplay"
    ).textContent =
        account.currency;

    const container =
        document.getElementById(
            "storeItems"
        );

    container.innerHTML = "";

    storeItems.forEach(
        item => {

            const div =
                document.createElement(
                    "div"
                );

            div.innerHTML = `
                <h3>${item.name}</h3>
                <p>Cost: ${item.price}</p>
                <button>
                    Buy
                </button>
            `;

            const button =
                div.querySelector(
                    "button"
                );

            button.addEventListener(
                "click",
                () => {

                    alert(
                        "Store purchases coming next."
                    );

                }
            );

            container.appendChild(
                div
            );

        }
    );

}

loadStore();
