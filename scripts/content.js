chrome.storage.local.get("enabled", data => {
    if (data.enabled) {
        start();
    }
});

function start() {
    const button = document.createElement("button");
    button.id = "analyse-btn";
    const icon = document.createElement("img");
    icon.src = chrome.runtime.getURL("icon.svg");
    icon.classList.add("filter-color", "no-select");
    icon.width = 24;
    icon.height = 24;
    button.appendChild(icon);

    button.onclick = () => {
        getGameInfo().then((gameInfo) => {
            chrome.storage.local.get(["site"], data => {
                if (data.site == "0") {
                    chrome.runtime.sendMessage({ site: "Lichess", pgn: gameInfo.pgn, isWhite: gameInfo.isWhite });
                }
                else if (data.site == "1") {
                    chrome.runtime.sendMessage({ site: "Wintrcat", pgn: gameInfo.pgn, isWhite: gameInfo.isWhite });
                }
                else if (data.site == "2") {
                    chrome.runtime.sendMessage({ site: "Chess.com", pgn: gameInfo.pgn, isWhite: gameInfo.isWhite });
                }
            });
        });

    }

    onload = () => {
        let container;
        if ((container = document.querySelector(".game-icons-container-component")) && !document.querySelector("#analyse-btn")) {
            container.insertBefore(button, container.children[0]);
        }

        const observer = new MutationObserver(() => {
            let container;
            if ((container = document.querySelector(".game-icons-container-component")) && !document.querySelector("#analyse-btn")) {
                container.insertBefore(button, container.children[0]);
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }
}

/**
 * Waits the the element until its created and returns
 * @param {String} selector
 */

function waitForElm(selector) {
    return new Promise(resolve => {
        if (document.querySelector(selector)) {
            return resolve(document.querySelector(selector));
        }

        const observer = new MutationObserver(mutations => {
            if (document.querySelector(selector)) {
                observer.disconnect();
                resolve(document.querySelector(selector));
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    });
}

/** 
 * Returns the PGN value and if the user is white or not
*/
async function getGameInfo() {
    (await waitForElm("button[aria-label='Share']")).click();
    (await waitForElm("button[aria-controls='tabpanel-pgn']")).click();
    let pgn = (await waitForElm('textarea[name="pgn"]')).value;
    (await waitForElm("button[aria-label='Close'].cc-close-button-component")).click();

    let isWhite = false;
    let username = document.querySelectorAll('div.cc-user-username-component')[1].textContent;
    if (pgn.includes('[White "' + username + '"]')) {
        isWhite = true;
    }

    return { pgn, isWhite };
}