async function verifyLogin() {

    const response =
        await fetch("/session");

    const data =
        await response.json();

    if (!data.loggedIn) {

        window.location.href =
            "index.html";

    }

}

verifyLogin();
