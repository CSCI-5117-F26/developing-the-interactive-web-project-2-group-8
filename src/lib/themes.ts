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
	blockText: string;
};

type ThemePreset = ActiveTheme & { name: string; source: string };

export const defaultCustomColors: ThemeColors = {
	background: '#fdf6e3',
	text: '#261f16',
	panel: '#eee8d5',
	selection: '#ddc794'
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
			ring: '#545c7e33',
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
			ring: '#2d353b00',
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
			ring: '#3b4252',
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
			panel: '#ffffff',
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
			'active-tab': '#ffffff'
		},
		blockText: '#1f2328',
		blocks: {
			flag: '#ddf4ff',
			assertion: '#a475f9',
			character: '#eff2f5',
			atom: '#d1d9e0',
			stub: '#e6eaef',
			regex_def: '#f6f8fa'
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
			border: '#BD93F9',
			input: '#191A21',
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
	return {
		id: 'custom',
		colors,
		blockText: colors.text,
		blocks: {
			flag: colors.selection,
			assertion: colors.panel,
			character: colors.background,
			atom: colors.panel,
			stub: colors.selection,
			regex_def: colors.selection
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
	const text = luminance(colors.text);
	return Math.min(
		...[colors.background, colors.panel, colors.selection].map((color) => {
			const surface = luminance(color);
			return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
		})
	);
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
