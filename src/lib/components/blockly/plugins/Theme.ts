import * as Blockly from 'blockly';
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
