import { json } from '@sveltejs/kit';
import manifest from '#lib/assets/manifest.json';
import icon from '#lib/assets/icon.svg?url&no-inline';

export function GET() {
	return json(
		{
			...manifest,
			icons: manifest.icons.map((entry) =>
				entry.src === 'icon.svg' ? { ...entry, src: icon } : entry
			)
		},
		{ headers: { 'content-type': 'application/manifest+json' } }
	);
}
