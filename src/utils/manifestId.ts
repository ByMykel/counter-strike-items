// Standalone so apiCache can read the version without importing manifestGuard.
let manifestId = ""

// Older versions of the site saved it in the browser
localStorage.removeItem("csgo-manifest-id")

export function getManifestId(): string {
    return manifestId
}

export function setManifestId(value: string) {
    manifestId = value
}
