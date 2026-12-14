const usernameInput =
    document.getElementById("username");

const passwordInput =
    document.getElementById("password");

const loginBtn =
    document.getElementById("loginBtn");

const rememberBox =
    document.getElementById("remember");

window.addEventListener("load", () => {

    const savedRemember =
        localStorage.getItem("remember");

    if (savedRemember === "true") {

        rememberBox.checked = true;

        usernameInput.value =
            localStorage.getItem("username") || "";
    }

});

rememberBox.addEventListener("change", () => {

    localStorage.setItem(
        "remember",
        rememberBox.checked
    );

    if (!rememberBox.checked) {

        localStorage.removeItem(
            "username"
        );

    }

});

loginBtn.addEventListener("click", async () => {

    const username =
        usernameInput.value.trim();

    const password =
        passwordInput.value;

    if (!username || !password) {

        alert(
            "Please enter a username and password."
        );

        return;
    }

    const response =
        await fetch("/login", {

            method: "POST",

            headers: {
                "Content-Type":
                "application/json"
            },

            body: JSON.stringify({
                username,
                password
            })

        });

    const data =
        await response.json();

    if (data.success) {

        if (rememberBox.checked) {

            localStorage.setItem(
                "username",
                username
            );

        }

        window.location.href =
            "menu.html";

    } else {

        alert(
            "Incorrect username or password."
        );

    }

});
