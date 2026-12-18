import * as Blockly from 'blockly';
<<<<<<< HEAD
import { defaultThemeSettings, selectedTheme, type ActiveTheme } from '#lib/themes.ts';

// https://docs.blockly.com/guides/configure/appearance/themes/
export function createBlocklyTheme(theme: ActiveTheme): Blockly.Theme {
	const { id, blocks, accents, blockText, blockOutline = blockText } = theme;
	const categories = accents?.colors ?? blocks;
	const blockStyles = Object.fromEntries(
		Object.entries(blocks).map(([name, color]) => [
			name,
			{
				colourPrimary: color,
				colourSecondary: color,
				colourTertiary: blockOutline
			}
		])
	);

	const name = id.replaceAll('-', '_');
	return Blockly.Theme.defineTheme(name, {
		name,
		base: Blockly.Themes.Classic,
		blockStyles,
		categoryStyles: {
			atom_category: { colour: categories.atom },
			assertion_category: { colour: categories.assertion },
			character_category: { colour: categories.character },
			flags_category: { colour: categories.flag },
			stubs_category: { colour: categories.stub }
		},
		componentStyles: {
			workspaceBackgroundColour: 'var(--blockly-workspace, #20212a)',
			toolboxBackgroundColour: 'var(--blockly-toolbox, #1c1c23)',
			toolboxForegroundColour: 'var(--foreground, #a9b1d6)',
			flyoutBackgroundColour: 'var(--blockly-flyout, #22232d)',
			flyoutForegroundColour: 'var(--foreground, #a9b1d6)',
			flyoutOpacity: 1,
			scrollbarColour: 'var(--editor-scrollbar, #292b3f)'
		},
		fontStyle: {
			// Blockly measures block fonts in points. The toolbox uses 16px.
			family: 'sans-serif',
			weight: '400',
			size: 11
		}
	});
}

export const TokyoNightTheme = createBlocklyTheme(selectedTheme(defaultThemeSettings()));
=======
const assertion = ['#f7768e', '#db7d8f', '#ffb7c5'];
const flags = ['#7aa2f7', '#7e9ddc', '#afc6fa'];
const character = ['#9ece6a', '#7a8e63', '#d2ff9f'];
const atom = ['#73daca', '#7bc3b7', '#b8fff3'];
const stub = ['#e4b369', '#d6a44e', '#ffdca0'];

const thm = {
	name: 'tokyo_night',
	base: Blockly.Themes.Classic,
	categoryStyles: {
		atom_category: { colour: atom[0] },
		assertion_category: { colour: assertion[0] },
		character_category: { colour: character[0] },
		flags_category: { colour: flags[0] },
		stubs_category: { colour: stub[0] }
	},
	blockStyles: {
		flag: {
			colourPrimary: flags[0],
			colourSecondary: flags[1],
			colourTertiary: flags[2]
		},
		assertion: {
			colourPrimary: assertion[0],
			colourSecondary: assertion[1],
			colourTertiary: assertion[2]
		},
		character: {
			colourPrimary: character[0],
			colourSecondary: character[1],
			colourTertiary: character[2]
		},
		atom: {
			colourPrimary: atom[0],
			colourSecondary: atom[1],
			colourTertiary: atom[2]
		},
		stub: {
			colourPrimary: stub[0],
			colourSecondary: stub[1],
			colourTertiary: stub[2]
		},
		regex_def: {
			colourPrimary: '#494c6f',
			colourSecondary: '#494c6f',
			colourTertiary: '#747796'
		}
	},
	componentStyles: {
		workspaceBackgroundColour: '#20212a',
		toolboxBackgroundColour: '#1c1c23',
		toolboxForegroundColour: '#a9b1d6',
		flyoutBackgroundColour: '#22232d',
		// flyoutForegroundColour: '#ccc',
		// flyoutOpacity: 1,
		scrollbarColour: '#292b3f'
		// insertionMarkerColour: '#fff',
		// insertionMarkerOpacity: 0.3,
		// scrollbarOpacity: 0.4,
		// cursorColour: '#d0d0d0',
		// blackBackground: '#333',

		// markerColour: "#3d59a1",
		// selectedGlowColour: "#3d59a1",
		// selectedGlowOpacity: 0.8,
	},
	fontStyle: {
		family: 'Noto Sans',
		weight: '400',
		size: 10
	}
};

export const TokyoNightTheme = Blockly.Theme.defineTheme('tokyo_night', thm);
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
