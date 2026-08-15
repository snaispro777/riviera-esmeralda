export function getLogoSrc(file = 'app-logo.png', version?: string | null) {
    return version ? `/${file}?v=${encodeURIComponent(version)}` : `/${file}`;
}


