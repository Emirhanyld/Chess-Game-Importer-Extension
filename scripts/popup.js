let toggle = document.querySelector("#enabled");
let site = document.querySelector("#site");
let autoFlip = document.querySelector("#autoFlip");
let request = document.querySelector("#request");
let depth = document.querySelector("#depth");
let sugArrows = document.querySelector("#sugArrows");
let lichess = document.querySelector("#lichess");
let wintrcat = document.querySelector("#wintrcat");

toggle.onchange = () => {
    chrome.storage.local.set({ "enabled": toggle.checked });
};
site.onchange = () => {
    chrome.storage.local.set({ "site": site.value });
    if(site.value == 0) {
        lichess.style.display = "block";
        wintrcat.style.display = "none";
    }
    else if (site.value == 1) {
        lichess.style.display = "none";
        wintrcat.style.display = "block";
    }
    else if (site.value == 2) {
        lichess.style.display = "none";
        wintrcat.style.display = "none";
    }
};
autoFlip.onchange = () => {
    chrome.storage.local.set({ "autoFlip": autoFlip.checked });
};
request.onchange = () => {
    chrome.storage.local.set({ "request": request.checked });
};
depth.oninput = () => {
    chrome.storage.local.set({ "depth": depth.value });
    depth.nextElementSibling.value = depth.value;
}
sugArrows.onchange = () => {
    chrome.storage.local.set({ "sugArrows": sugArrows.checked });
}


chrome.storage.local.get(["enabled", "site", "autoFlip", "request", "depth", "sugArrows"], data => {
    if(typeof data.enabled !== "undefined") {
        toggle.checked = data.enabled;
    }
    if(typeof data.site !== "undefined") {
        site.selectedIndex = data.site;
    }
    if(typeof data.autoFlip !== "undefined") {
        autoFlip.checked = data.autoFlip;
    }
    if(typeof data.request !== "undefined") {
        request.checked = data.request;
    }
    if(typeof data.depth !== "undefined") {
        depth.value = data.depth;
        depth.nextElementSibling.value = depth.value;
    }
    if(typeof data.sugArrows !== "undefined") {
        sugArrows.checked = data.sugArrows;
    }

    if(data.site == 0) {
        lichess.style.display = "block";
        wintrcat.style.display = "none";
    }
    else if (data.site == 1) {
        lichess.style.display = "none";
        wintrcat.style.display = "block";
    }
    else if (site.value == 2) {
        lichess.style.display = "none";
        wintrcat.style.display = "none";
    }
});