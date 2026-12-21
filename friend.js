const FRIEND_KEY = "look-it-up";
const FRIEND_MAX = 20;

function isValidName(name) {
    return name.length <= FRIEND_MAX && /^\p{L}[\p{L}\p{M} '’.\-]*$/u.test(name);
}

async function isCleanName(name) {
    if (!isValidName(name)) return false;

    const squished = name.replace(/[^\p{L}]/gu, "");
    for (const text of new Set([name, squished])) {
        const res = await fetch("https://www.purgomalum.com/service/containsprofanity?text=" + encodeURIComponent(text));
        if (!res.ok) throw new Error("Filter unavailable");
        if ((await res.text()).trim() !== "false") return false;
    }
    return true;
}

function scramble(bytes) {
    return bytes.map((b, i) => b ^ FRIEND_KEY.charCodeAt(i % FRIEND_KEY.length) ^ (i * 31 & 255));
}

function checksum(bytes) {
    return bytes.reduce((sum, b) => (sum * 33 + b) & 255, 7);
}

function encodeName(name) {
    const bytes = new TextEncoder().encode(name);
    const all = scramble(Uint8Array.of(...bytes, checksum(bytes)));
    return btoa(String.fromCharCode(...all)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeName(code) {
    try {
        const raw = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
        const all = scramble(Uint8Array.from(raw, c => c.charCodeAt(0)));
        const bytes = all.slice(0, -1);
        if (checksum(bytes) !== all[all.length - 1]) return null;
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
        return null;
    }
}
