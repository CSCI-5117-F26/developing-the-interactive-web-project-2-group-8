import { resolve } from '$app/paths';

export async function canReachMatch(): Promise<boolean> {
	try {
		// https://developer.mozilla.org/en-US/docs/Web/API/Request/cache
		// https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/timeout_static
		const response = await fetch(resolve('/match'), {
			method: 'HEAD',
			cache: 'no-store',
			signal: AbortSignal.timeout?.(5000)
		});
		return response.ok;
	} catch {
		return false;
	}
}
