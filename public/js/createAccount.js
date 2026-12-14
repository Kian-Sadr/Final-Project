const createBtn =
    document.getElementById(
        "createAccountBtn"
    );

createBtn.addEventListener(
    "click",
    async () => {

        const username =
            document.getElementById(
                "newUsername"
            ).value.trim();

        const password =
            document.getElementById(
                "newPassword"
            ).value;

        const fleetTheme =
            document.getElementById(
                "fleetTheme"
            ).value;

        if (!username ||
            !password ||
            !fleetTheme) {

            alert(
                "All fields are required."
            );

            return;
        }

        const response =
            await fetch(
                "/createAccount",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                        "application/json"
                    },

                    body: JSON.stringify({
                        username,
                        password,
                        fleetTheme
                    })
                }
            );

        const data =
            await response.json();

        if (data.success) {

            window.location.href =
                "menu.html";

        } else {

            alert(data.message);

        }

    }
);
