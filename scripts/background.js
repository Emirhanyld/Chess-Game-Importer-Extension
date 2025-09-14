chrome.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === "install") {
        chrome.storage.local.set({ "enabled": true, "site": "0", "autoFlip": true, "request": true, "depth": 16, "sugArrows": true });
    }
});


chrome.runtime.onMessage.addListener((message) => {
    if (message.site == "Lichess") {
        importToLichess(message.pgn, message.isWhite);
    }
    else if (message.site == "Wintrcat") {
        importToWintrcat(message.pgn);
    }
    else if (message.site == "Chess.com") {
        importToChesscom(message.pgn, message.isWhite);
    }
});

async function importToLichess(pgn, isWhite) {
    const url = 'https://lichess.org/paste';
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    const newTab = await createTab(url, tab.index + 1);

    chrome.scripting.executeScript({
        target: {
            tabId: newTab.id
        },
        func: (pgn) => {
            document.querySelector("#form3-pgn").value = pgn;
            document.querySelector("#main-wrap > main > form > div.form-actions.single > button").click();
        },
        args: [pgn]
    });

    chrome.tabs.onUpdated.addListener(function listener(id, info) {
        if (id == newTab.id && info.status == "complete") {
            chrome.scripting.executeScript({
                target: {
                    tabId: newTab.id
                },
                func: (isWhite) => {
                    var evt = new MouseEvent("mousedown", {
                        bubbles: true,
                        cancelable: true,
                    });
                    chrome.storage.local.get(["autoFlip", "request"], data => {
                        if (data.autoFlip) {
                            if ((!isWhite && document.querySelector('#main-wrap > main > div.analyse__board.main-board > div.cg-wrap.cgv1.manipulable').classList.contains("orientation-white")) || (isWhite && document.querySelector('#main-wrap > main > div.analyse__board.main-board > div.cg-wrap.cgv1.manipulable').classList.contains("orientation-black"))) {
                                document.querySelector('button[data-act="menu"]').dispatchEvent(evt);
                                document.querySelector('a[title="Hotkey: f"]').click();
                                document.querySelector('button[data-act="menu"]').dispatchEvent(evt);
                            }
                        }
                        if (data.request) {
                            document.querySelector("#main-wrap > main > div.analyse__underboard > div.analyse__underboard__panels > div.computer-analysis.active > form > button").click();
                        }
                    });
                },
                args: [isWhite]
            });

        }
    });
}

async function importToWintrcat(pgn) {
    const url = 'https://chess.wintrcat.uk/';
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    const newTab = await createTab(url, tab.index + 1);
    chrome.scripting.executeScript({
        target: {
            tabId: newTab.id
        },
        func: (pgn) => {
            chrome.storage.local.get(["depth", "sugArrows"], data => {
                document.querySelector("#pgn").value = pgn;
                document.querySelector("#depth-slider").value = data.depth;
                document.querySelector("#depth-counter").textContent = data.depth;
                document.querySelector("#review-button").click();
                if (data.sugArrows) {
                    document.querySelector("#suggestion-arrows-setting").checked = true;
                }
            });
        },
        args: [pgn]
    });
}

async function importToChesscom(pgn, isWhite) {
    // const whiteUrl = "https://www.chess.com/analysis/game/live/101245901027?tab=analysis";
    // const blackUrl = "https://www.chess.com/analysis/game/live/101246033507?tab=analysis";

    const whiteUrl = "https://www.chess.com/analysis/game/live/91648190195?tab=analysis";
    const blackUrl = "https://www.chess.com/analysis/game/live/96745748655?tab=analysis";

    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    let newTab;
    if (isWhite) {
        newTab = await createTab(whiteUrl, tab.index + 1);
    }
    else {
        newTab = await createTab(blackUrl, tab.index + 1);
    }
    chrome.scripting.executeScript({
        target: {
            tabId: newTab.id
        },
        func: async (pgn, isWhite) => {
            setTimeout( async () => {
                (await waitForElm("button[data-cy='analysis-secondary-controls-add-game'], button[data-tooltip-target='9']")).click();
                (await waitForElm("button[data-cy='load-from-pgn'], span.icon-font-chess.setup-board-option-icon.chess-board")).click();
                (await waitForElm('textarea[data-cy="pgn-textarea"], textarea.load-from-pgn-textarea')).value = pgn;
                (await waitForElm('textarea[data-cy="pgn-textarea"], textarea.load-from-pgn-textarea')).dispatchEvent(new Event('input', { 'bubbles': true, 'cancelable': true }));
                (await waitForElm("button[data-cy='add-games-btn'], button.cc-button-component.cc-button-primary")).click();
                (await waitForElm("span.icon-font-chess.board-tab-item-icon.best")).click();
                if(!isWhite) {
                    document.querySelector("#board-controls-flip").click();
                }
            }, 500);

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
        },
        args: [pgn, isWhite]
    });

}

function createTab(url, index) {
    return new Promise(resolve => {
        chrome.tabs.create({
            url: url,
            index: index
        }, async tab => {
            chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
                if (info.status === 'complete' && tabId === tab.id) {
                    chrome.tabs.onUpdated.removeListener(listener);
                    resolve(tab);
                }
            });
        });
    });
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