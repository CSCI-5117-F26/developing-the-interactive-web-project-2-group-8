import * as Blockly from 'blockly';
import { defaultThemeSettings, selectedTheme, type ActiveTheme } from '#lib/themes.ts';

// https://docs.blockly.com/guides/configure/appearance/themes/
export function createBlocklyTheme(theme: ActiveTheme): Blockly.Theme {
	const { id, blocks, blockText } = theme;
	const blockStyles = Object.fromEntries(
		Object.entries(blocks).map(([name, color]) => [
			name,
			{
				colourPrimary: color,
				colourSecondary: color,
				colourTertiary: blockText
			}
		])
	);

	const name = id.replaceAll('-', '_');
	return Blockly.Theme.defineTheme(name, {
		name,
		base: Blockly.Themes.Classic,
		blockStyles,
		categoryStyles: {
			atom_category: { colour: blocks.atom },
			assertion_category: { colour: blocks.assertion },
			character_category: { colour: blocks.character },
			flags_category: { colour: blocks.flag },
			stubs_category: { colour: blocks.stub }
		},
		componentStyles: {
			workspaceBackgroundColour: 'var(--blockly-workspace, #20212a)',
			toolboxBackgroundColour: 'var(--background, #1c1c23)',
			toolboxForegroundColour: 'var(--foreground, #a9b1d6)',
			flyoutBackgroundColour: 'var(--blockly-flyout, #22232d)',
			scrollbarColour: 'var(--editor-scrollbar, #292b3f)'
		},
		fontStyle: {
			family: 'Noto Sans',
			weight: '400',
			size: 10
		}
	});
}

export const TokyoNightTheme = createBlocklyTheme(selectedTheme(defaultThemeSettings()));
