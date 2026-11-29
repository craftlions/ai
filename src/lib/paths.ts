const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export function sitePath(path = "/"): string {
	return `${BASE}${path}`;
}

export function isSitePath(pathname: string): boolean {
	return pathname === BASE || pathname.startsWith(`${BASE}/`);
}
