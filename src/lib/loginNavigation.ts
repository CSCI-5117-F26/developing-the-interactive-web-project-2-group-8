import { resolve } from '$app/paths';

export function loginUrl(from: Pick<URL, 'href' | 'pathname' | 'search' | 'hash'>) {
	const query = new URLSearchParams({ returnTo: from.pathname + from.search + from.hash });
	const loginPath = new URL(resolve('/login'), from.href).pathname;
	return `${loginPath}?${query}`;
}

export function loginDestinations(
	url: Pick<URL, 'origin' | 'href'> & { searchParams: Pick<URLSearchParams, 'get'> }
) {
	const absolutePath = (path: string) => new URL(path, url.href).pathname;
	const match = absolutePath(resolve('/match'));
	const fallback = { afterLogin: match, asGuest: match, canGoBack: false };
	const from = url.searchParams.get('returnTo');
	if (!from?.startsWith('/') || from.startsWith('//')) return fallback;

	try {
		const destination = new URL(from, url.origin);
		if (destination.origin !== url.origin) return fallback;

		const { pathname, search, hash } = destination;
		const target = pathname + search + hash;
		const publicPages: string[] = [
			match,
			absolutePath(resolve('/substitution')),
			absolutePath(resolve('/extraction')),
			absolutePath(resolve('/explore'))
		];
		if (publicPages.includes(pathname)) {
			return { afterLogin: target, asGuest: target, canGoBack: true };
		}

		const library = absolutePath(resolve('/library'));
		if (
			pathname === library ||
			pathname === absolutePath(resolve('/pipeline')) ||
			pathname.startsWith(`${library}/publish/`)
		) {
			return { ...fallback, afterLogin: target };
		}
	} catch {
		return fallback;
	}
	return fallback;
}
