const coinGeckoUrl = "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,tether,usd-coin,binancecoin&order=market_cap_desc&per_page=5&page=1&sparkline=false&price_change_percentage=24h";

const supportedAssets = [
    {
        id: "bitcoin",
        name: "Bitcoin",
        symbol: "BTC",
        available: 0,
        decimals: 8,
        locked: 325.21547821,
        fallbackPrice: 68625.62,
        fallbackChange: 1.27,
        color: "#f7931a"
    },
    {
        id: "ethereum",
        name: "Ethereum",
        symbol: "ETH",
        available: 0,
        decimals: 8,
        locked: 4658.98765432,
        fallbackPrice: 2778.64,
        fallbackChange: 2.35,
        color: "#627eea"
    },
    {
        id: "tether",
        name: "Tether",
        symbol: "USDT",
        available: 0,
        decimals: 2,
        locked: 8945230.64,
        fallbackPrice: 1,
        fallbackChange: 0.01,
        color: "#26a17b"
    },
    {
        id: "usd-coin",
        name: "USD Coin",
        symbol: "USDC",
        available: 0,
        decimals: 2,
        locked: 5263753.21,
        fallbackPrice: 1,
        fallbackChange: -0.02,
        color: "#2775ca"
    },
    {
        id: "binancecoin",
        name: "Binance Coin",
        symbol: "BNB",
        available: 0,
        decimals: 8,
        locked: 12745.532146,
        fallbackPrice: 313.84,
        fallbackChange: 1.64,
        color: "#f3ba2f"
    }
];

const rowsContainer = document.querySelector("#assetRows");
const modalLayers = document.querySelectorAll(".modal-layer");
const validUsername = "QFSClient9";
const validPassword = "quantum2026";
const authModal = document.querySelector("#authModal");

function getAuthSession() {
    try {
        return window.sessionStorage?.getItem("qfs-authenticated") === "true";
    } catch (error) {
        return false;
    }
}

function setAuthSession() {
    try {
        window.sessionStorage?.setItem("qfs-authenticated", "true");
    } catch (error) {
        // Authentication still works for the current page even when storage is unavailable.
    }
}

function clearAuthSession() {
    try {
        window.sessionStorage?.removeItem("qfs-authenticated");
    } catch (error) {
        // Nothing to clear when storage is unavailable.
    }
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

function formatAmount(value, decimals, symbol) {
    return `${Number(value).toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    })} ${symbol}`;
}

function formatChange(value) {
    const number = Number(value) || 0;
    return `${number >= 0 ? "+" : ""}${number.toFixed(2)}%`;
}

function coinIcon(asset, marketData) {
    if (marketData?.image) {
        return `<img class="coin-icon" src="${marketData.image}" alt="" loading="lazy" />`;
    }

    return `<span class="coin-icon" style="background:${asset.color}"></span>`;
}

function renderAssets(markets = []) {
    const marketById = new Map(markets.map((coin) => [coin.id, coin]));

    rowsContainer.innerHTML = supportedAssets.map((asset) => {
        const marketData = marketById.get(asset.id);
        const price = Number(marketData?.current_price ?? asset.fallbackPrice);
        const change = Number(marketData?.price_change_percentage_24h ?? asset.fallbackChange);
        const totalValue = asset.locked * price;
        const changeClass = change >= 0 ? "positive" : "negative";

        return `
            <tr>
                <td data-label="Asset">
                    <span class="asset-name">
                        ${coinIcon(asset, marketData)}
                        <span>${asset.name} <span class="asset-symbol">${asset.symbol}</span></span>
                    </span>
                </td>
                <td class="zero" data-label="Available">${formatAmount(asset.available, asset.decimals, asset.symbol)}</td>
                <td data-label="Locked">${formatAmount(asset.locked, asset.decimals, asset.symbol)}</td>
                <td data-label="Total Value">${currencyFormatter.format(totalValue)}</td>
                <td class="${changeClass}" data-label="24H Change">${formatChange(change)}</td>
            </tr>
        `;
    }).join("");
}

function openModal(modalId) {
    const modal = document.querySelector(`#${modalId}`);

    if (!modal) {
        return;
    }

    closeModals();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
}

function closeModals() {
    modalLayers.forEach((modal) => {
        modal.classList.remove("is-open");
        modal.setAttribute("aria-hidden", "true");
    });
    document.body.classList.remove("modal-open");
}

function unlockPortal() {
    document.body.classList.remove("auth-locked");
    document.body.classList.add("authenticated");
    closeAuthModal();
    setAuthSession();
}

function openAuthModal() {
    authModal?.classList.add("is-open");
    authModal?.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
}

function closeAuthModal() {
    authModal?.classList.remove("is-open");
    authModal?.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
}

function handleAuthSubmit(form) {
    const username = form.elements.username.value.trim();
    const password = form.elements.password.value;
    const error = form.querySelector("[data-auth-error]");

    if (username === validUsername && password === validPassword) {
        if (error) {
            error.textContent = "";
        }
        unlockPortal();
        return;
    }

    if (error) {
        error.textContent = "Incorrect username or password.";
    }
    form.elements.password.value = "";
    form.elements.password.focus();
}

if (new URLSearchParams(window.location.search).has("logout")) {
    clearAuthSession();
}

if (getAuthSession()) {
    unlockPortal();
}

document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-modal-target]");
    const closer = event.target.closest("[data-modal-close]");
    const switcher = event.target.closest("[data-switch-modal]");
    const authOpener = event.target.closest("[data-auth-open]");
    const authCloser = event.target.closest("[data-auth-close]");
    const authSubmitter = event.target.closest(".login-submit");
    const copyAddress = event.target.closest("[data-copy-address]");

    if (opener) {
        openModal(opener.dataset.modalTarget);
    }

    if (switcher) {
        openModal(switcher.dataset.switchModal);
    }

    if (closer) {
        closeModals();
    }

    if (authOpener) {
        openAuthModal();
    }

    if (authCloser) {
        closeAuthModal();
    }

    if (authSubmitter) {
        const form = authSubmitter.closest("[data-auth-form]");
        if (form) {
            event.preventDefault();
            handleAuthSubmit(form);
        }
    }

    if (copyAddress) {
        const address = document.querySelector("#usdcAddress")?.textContent.trim();
        if (address && navigator.clipboard) {
            navigator.clipboard.writeText(address).catch(() => {});
        }
        copyAddress.textContent = "✓";
        window.setTimeout(() => {
            copyAddress.textContent = "▣";
        }, 1200);
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeModals();
        closeAuthModal();
    }
});

document.querySelectorAll("[data-auth-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        handleAuthSubmit(form);
    });
});

async function loadMarketData() {
    try {
        const response = await fetch(coinGeckoUrl, {
            headers: {
                accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error(`CoinGecko returned ${response.status}`);
        }

        const markets = await response.json();
        renderAssets(markets);
    } catch (error) {
        console.warn("Using fallback crypto data:", error);
        renderAssets();
    }
}

loadMarketData();
