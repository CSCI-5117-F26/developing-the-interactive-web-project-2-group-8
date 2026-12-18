export type ThemeColors = {
	background: string;
	text: string;
	panel: string;
	selection: string;
};

export type SavedTheme = {
	id: string;
	name: string;
	colors: ThemeColors;
};

export type ThemeSettings = {
	selected: string;
	savedThemes: SavedTheme[];
};

export type AccountThemeSettings = {
	userId: string;
	revision: string | null;
	settings: ThemeSettings;
};

type BlockColors = {
	flag: string;
	assertion: string;
	character: string;
	atom: string;
	stub: string;
	regex_def: string;
};

type ThemeChrome = {
	sidebar: string;
	'sidebar-text': string;
	border: string;
	input: string;
	ring: string;
	cursor: string;
	error: string;
	tab: string;
	'active-tab': string;
};

export type ActiveTheme = {
	id: string;
	colors: ThemeColors;
	chrome?: ThemeChrome;
	blocks: BlockColors;
	accents?: { colors: BlockColors; text: string };
	blockText: string;
	blockOutline?: string;
};

type ThemePreset = ActiveTheme & { name: string; source: string };

export const defaultCustomColors: ThemeColors = {
	background: '#faf9f6',
	text: '#292e33',
	panel: '#e6e2da',
	selection: '#c8d8e8'
};

export const themePresets: ThemePreset[] = [
	{
		id: 'tokyo-night',
		name: 'Tokyo Night',
		source:
			'https://github.com/tokyo-night/tokyo-night-vscode-theme/blob/7c0f11eaef322f293621ca7befe462214b7ea468/themes/tokyo-night-color-theme.json',
		colors: {
			background: '#1a1b26',
			text: '#a9b1d6',
			panel: '#16161e',
			selection: '#515c7e4d'
		},
		chrome: {
			sidebar: '#16161e',
			'sidebar-text': '#787c99',
			border: '#101014',
			input: '#0f0f14',
			ring: '#7aa2f7',
			cursor: '#c0caf5',
			error: '#db4b4b',
			tab: '#16161e',
			'active-tab': '#16161e'
		},
		blockText: '#1a1b26',
		blocks: {
			flag: '#7aa2f7',
			assertion: '#f7768e',
			character: '#9ece6a',
			atom: '#73daca',
			stub: '#e0af68',
			regex_def: '#a9b1d6'
		}
	},
	{
		id: 'everforest-dark',
		name: 'Everforest Dark',
		source:
			'https://github.com/sainnhe/everforest-vscode/blob/b17f8affe9096f18d209caf2fc26322490e55857/themes/everforest-dark.json',
		colors: {
			background: '#2d353b',
			text: '#d3c6aa',
			panel: '#2d353b',
			selection: '#475258c0'
		},
		chrome: {
			sidebar: '#2d353b',
			'sidebar-text': '#859289',
			border: '#2d353b',
			input: '#4f585e',
			ring: '#a7c080',
			cursor: '#d3c6aa',
			error: '#da6362',
			tab: '#2d353b',
			'active-tab': '#2d353b'
		},
		blockText: '#2d353b',
		blocks: {
			flag: '#7fbbb3',
			assertion: '#e67e80',
			character: '#a7c080',
			atom: '#83c092',
			stub: '#dbbc7f',
			regex_def: '#d699b6'
		}
	},
	{
		id: 'nord',
		name: 'Nord',
		source:
			'https://github.com/nordtheme/visual-studio-code/blob/8ead09822c02d0d49d0f764104505e5a34d3689f/themes/nord-color-theme.json',
		colors: {
			background: '#2e3440',
			text: '#d8dee9',
			panel: '#2e3440',
			selection: '#434c5ecc'
		},
		chrome: {
			sidebar: '#2e3440',
			'sidebar-text': '#d8dee9',
			border: '#3b4252',
			input: '#3b4252',
			ring: '#88c0d0',
			cursor: '#d8dee9',
			error: '#bf616a',
			tab: '#2e3440',
			'active-tab': '#3b4252'
		},
		blockText: '#2e3440',
		blocks: {
			flag: '#88c0d0',
			assertion: '#d8dee9',
			character: '#a3be8c',
			atom: '#8fbcbb',
			stub: '#ebcb8b',
			regex_def: '#81a1c1'
		}
	},
	{
		id: 'github-light-colorblind',
		name: 'GitHub Light Colorblind',
		source:
			'https://open-vsx.org/api/GitHub/github-vscode-theme/6.6.1/file/GitHub.github-vscode-theme-6.6.1.vsix',
		colors: {
			background: '#ffffff',
			text: '#1f2328',
			panel: '#f6f8fa',
			selection: '#54aeff40'
		},
		chrome: {
			sidebar: '#f6f8fa',
			'sidebar-text': '#1f2328',
			border: '#d1d9e0',
			input: '#d1d9e0',
			ring: '#0969da',
			cursor: '#0969da',
			error: '#bc4c00',
			tab: '#f6f8fa',
			'active-tab': '#ddf4ff'
		},
		blockText: '#1f2328',
		blockOutline: '#59636e',
		accents: {
			text: '#ffffff',
			colors: {
				flag: '#bc4c00',
				assertion: '#8250df',
				character: '#0969da',
				atom: '#59636e',
				stub: '#9a6700',
				regex_def: '#0550ae'
			}
		},
		blocks: {
			flag: '#fff1e5',
			assertion: '#a475f9',
			character: '#b6e3ff',
			atom: '#d1d9e0',
			stub: '#fff8c5',
			regex_def: '#ddf4ff'
		}
	},
	{
		id: 'dracula',
		name: 'Dracula',
		source:
			'https://github.com/dracula/visual-studio-code/blob/b50e62e320906d5f57a8bf05fd6ddf23b890d6dd/src/dracula.yml',
		colors: {
			background: '#282A36',
			text: '#F8F8F2',
			panel: '#21222C',
			selection: '#44475A'
		},
		chrome: {
			sidebar: '#21222C',
			'sidebar-text': '#F8F8F2',
			border: '#44475A',
			input: '#6272A4',
			ring: '#6272A4',
			cursor: '#F8F8F2',
			error: '#FF5555',
			tab: '#21222C',
			'active-tab': '#282A36'
		},
		blockText: '#282A36',
		blocks: {
			flag: '#8BE9FD',
			assertion: '#FF79C6',
			character: '#50FA7B',
			atom: '#FFB86C',
			stub: '#F1FA8C',
			regex_def: '#BD93F9'
		}
	}
];

export const themeContext = Symbol('regextra-theme');

export const themeStorageKey = 'regextra-theme-settings';

export function saveBrowserThemeSettings(settings: ThemeSettings, accountId?: string) {
	localStorage.setItem(themeStorageKey, JSON.stringify({ ...settings, accountId }));
}

export function clearBrowserThemesForAccount(accountId: string) {
	try {
		const stored = JSON.parse(localStorage.getItem(themeStorageKey) ?? 'null');
		if (stored?.accountId === accountId) localStorage.removeItem(themeStorageKey);
	} catch {}
}

const previousPresetIds: Record<string, string> = {
	forest: 'everforest-dark',
	ocean: 'nord',
	paper: 'github-light-colorblind'
};

export function defaultThemeSettings(): ThemeSettings {
	return { selected: 'tokyo-night', savedThemes: [] };
}

export function selectedTheme(settings: ThemeSettings): ActiveTheme {
	const saved = settings.savedThemes.find((theme) => theme.id === settings.selected);
	if (!saved)
		return themePresets.find((preset) => preset.id === settings.selected) ?? themePresets[0];

	const { colors } = saved;
	const light = nativeColorScheme(colors) === 'light';
	const accentText = light ? '#ffffff' : '#000000';
	const defaults = light
		? {
				flag: '#3e657a',
				assertion: '#984933',
				character: '#336b61',
				atom: '#5c5968',
				stub: '#765718',
				regex_def: '#4d5890'
			}
		: themePresets[0].blocks;

	function visibleAccent(color: string) {
		return (
			contrastRatio(color, colors.panel) >= 3 &&
			contrastRatio(color, accentText) >= minimumTextContrast
		);
	}

	const accentColors = { ...defaults };
	if (visibleAccent(colors.selection)) accentColors.flag = colors.selection;
	for (const name of Object.keys(accentColors) as (keyof BlockColors)[]) {
		if (!visibleAccent(accentColors[name])) accentColors[name] = colors.text;
	}

	return {
		id: 'custom',
		colors,
		blockText: colors.text,
		accents: { text: accentText, colors: accentColors },
		blocks: {
			flag: colors.selection,
			assertion: colors.panel,
			character: colors.background,
			atom: colors.panel,
			stub: colors.background,
			regex_def: colors.panel
		}
	};
}

// https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
function luminance(hex: string): number {
	const channels = [1, 3, 5].map((start) => {
		const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
		return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export const minimumTextContrast = 4.5;

export function nativeColorScheme(colors: ThemeColors): 'light' | 'dark' {
	return luminance(colors.background) < luminance(colors.text) ? 'dark' : 'light';
}

export function paletteContrast(colors: ThemeColors): number {
	return Math.min(
		...[colors.background, colors.panel, colors.selection].map((color) =>
			contrastRatio(colors.text, color)
		)
	);
}

function contrastRatio(firstColor: string, secondColor: string): number {
	const first = luminance(firstColor);
	const second = luminance(secondColor);
	return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function isHexColor(value: unknown): value is string {
	return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

function isSavedTheme(value: unknown): value is SavedTheme {
	if (!value || typeof value !== 'object') return false;
	const { id, name, colors } = value as Partial<SavedTheme>;
	return (
		typeof id === 'string' &&
		id.startsWith('custom-') &&
		typeof name === 'string' &&
		name.trim().length > 0 &&
		name.length <= 40 &&
		!!colors &&
		isHexColor(colors.background) &&
		isHexColor(colors.text) &&
		isHexColor(colors.panel) &&
		isHexColor(colors.selection) &&
		paletteContrast(colors) >= minimumTextContrast
	);
}

export function parseAccountThemeSettings(value: unknown): ThemeSettings | null {
	if (!value || typeof value !== 'object') return null;
	const { selected, savedThemes } = value as Partial<ThemeSettings>;
	if (typeof selected !== 'string' || !Array.isArray(savedThemes)) return null;
	if (savedThemes.length > 100 || !savedThemes.every(isSavedTheme)) return null;

	const ids = new Set(savedThemes.map((theme) => theme.id));
	if (ids.size !== savedThemes.length || savedThemes.some((theme) => theme.id.length > 64))
		return null;
	if (!ids.has(selected) && !themePresets.some((theme) => theme.id === selected)) return null;

	return {
		selected,
		savedThemes: savedThemes.map(
			({ id, name, colors: { background, text, panel, selection } }) => ({
				id,
				name: name.trim(),
				colors: { background, text, panel, selection }
			})
		)
	};
}

// https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
export function loadThemeSettings(): ThemeSettings {
	const defaults = defaultThemeSettings();
	if (typeof window === 'undefined') return defaults;

	try {
		const stored = JSON.parse(localStorage.getItem(themeStorageKey) ?? 'null');
		const savedThemes = Array.isArray(stored?.savedThemes)
			? stored.savedThemes.filter(isSavedTheme)
			: defaults.savedThemes;
		const storedId = typeof stored?.selected === 'string' ? stored.selected : '';
		const selectedId = Object.hasOwn(previousPresetIds, storedId)
			? previousPresetIds[storedId]
			: storedId;
		const hasSelection = [...themePresets, ...savedThemes].some((theme) => theme.id === selectedId);
		const selected = hasSelection ? selectedId : defaults.selected;
		return { selected, savedThemes };
	} catch {
		return defaults;
	}
}
