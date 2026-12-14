import * as Blockly from 'blockly';
import {
	isNonBinaryUnicodeProperty,
	isValidUnicodePropertyName,
	isValidUnicodePropertyValue
} from './plugins/UnicodeProperties';
import { getRegexFlagModifierRows } from './plugins/RegexFlagModifierMutator';

export const regularExpressionGenerator = new Blockly.Generator('RegEx');
regularExpressionGenerator.INDENT = '';
const Order = {
	ATOMIC: 0
};

export function workspaceToRegexCode(workspace: Blockly.Workspace) {
	regularExpressionGenerator.init(workspace);
	const code: string[] = [];

	for (const block of workspace.getTopBlocks(true)) {
		if (block.type !== 'regex_definition') continue;
		const generated = regularExpressionGenerator.blockToCode(block);
		const line = Array.isArray(generated) ? generated[0] : generated;
		if (line) code.push(line);
	}

	let result = regularExpressionGenerator.finish(code.join('\n'));
	result = result.replace(/^\s+\n/, '');
	result = result.replace(/\n\s+$/, '\n');
	return result.replace(/[ \t]+\n/g, '\n');
}

regularExpressionGenerator.scrub_ = function (block, code, thisOnly) {
	const nextBlock = block.nextConnection && block.nextConnection.targetBlock();
	if (nextBlock && !thisOnly) {
		return code + regularExpressionGenerator.blockToCode(nextBlock);
	}
	return code;
};

<<<<<<< HEAD
function getRegexParts(block: Blockly.Block, generator: Blockly.CodeGenerator) {
	const pattern = generator.statementToCode(block, 'regex');
	const flags = generator.statementToCode(block, 'flags');

	return {
		pattern: pattern === ' ' ? '' : pattern,
		flags: flags === ' ' ? '' : flags
	};
}

export function workspaceToRegexParts(workspace: Blockly.Workspace) {
	const definitions = workspace
		.getTopBlocks(false)
		.filter((block) => block.type === 'regex_definition' && block.isEnabled());
	const definition = definitions[0];

	if (!definition || definitions.length !== 1) {
		throw new Error('Export requires one enabled Regular Expression block.');
	}

	regularExpressionGenerator.init(workspace);
	return getRegexParts(definition, regularExpressionGenerator);
}

regularExpressionGenerator.forBlock['regex_definition'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const { pattern, flags } = getRegexParts(block, generator);
	return `/${pattern}/${flags}`;
};

regularExpressionGenerator.forBlock['regex_stub_def'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	return '';
};

regularExpressionGenerator.forBlock['regex_stub_call'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const procedureId = (block as Blockly.Block & { model?: { getId(): string } }).model?.getId();
	if (!procedureId) return '';

	const definition = block.workspace.getAllBlocks(false).find((candidate) => {
		const procedureBlock = candidate as Blockly.Block & {
			isProcedureDef?: () => boolean;
			getProcedureModel?: () => { getId(): string } | undefined;
		};
		return (
			procedureBlock.isProcedureDef?.() &&
			procedureBlock.getProcedureModel?.()?.getId() === procedureId
		);
	});
	if (!definition) return '';

=======
regularExpressionGenerator.forBlock['regex_definition'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const regexValue = generator.statementToCode(block, 'regex');
	const flagValue = generator.statementToCode(block, 'flags');
	// console.log( regexValue, flagValue )

	let returnValue = '';
	returnValue += '/';
	if (regexValue != ' ') returnValue += regexValue;
	returnValue += '/';
	if (flagValue != ' ') returnValue += flagValue;

	return returnValue;
};

regularExpressionGenerator.forBlock['regex_stub_def'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	return '';
};

regularExpressionGenerator.forBlock['regex_stub_call'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const procedureId = (block as Blockly.Block & { model?: { getId(): string } }).model?.getId();
	if (!procedureId) return '';

	const definition = block.workspace.getAllBlocks(false).find((candidate) => {
		const procedureBlock = candidate as Blockly.Block & {
			isProcedureDef?: () => boolean;
			getProcedureModel?: () => { getId(): string } | undefined;
		};
		return (
			procedureBlock.isProcedureDef?.() &&
			procedureBlock.getProcedureModel?.()?.getId() === procedureId
		);
	});
	if (!definition) return '';

>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
	return generator.statementToCode(definition, 'capture');
};

/* ----- Atoms ----- */
regularExpressionGenerator.forBlock['atom_character'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	var r = '';
	var i = 0;

	while (block.getInput(`c${i}`)) {
		r += generator.valueToCode(block, `c${i}`, Order.ATOMIC);
		i++;
	}
	return r;
};

// TODO global capturize
regularExpressionGenerator.forBlock['atom_quantifier'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	let capture = generator.statementToCode(block, 'capture');
	var drpdwn = block.getFieldValue('q_type');
	const mn = block.getFieldValue('mn');
	const mx = block.getFieldValue('mx');
	var needsCapture = false;
	// check how many blocks are within the capture.
	// If there is more than one, we need a capture group.

	var target = block.getInputTargetBlock('capture');
	let v;

	// if the block within the capture has a block after it
	if (target?.nextConnection?.targetConnection) needsCapture = true;
	// if (  )

	// if ( mn == 0 && mx == 1 ) drpdwn = "OPT";
	// if ( mn == 0 ) drpdwn = "ZOM";
	// if ( mn == 1 ) drpdwn = "OOM";

	switch (drpdwn) {
		case 'ZOM':
			v = '*';
			break;
		case 'OOM':
			v = '+';
			break;
		case 'OPT':
			v = '?';
			break;

		case 'ATL':
			v = `{${mn},}`;
			break;
		case 'EX':
			v = `{${mn}}`;
			break;

		case 'BT':
			v = `{${mn},${mx}}`;
			break;
	}

	if (needsCapture) capture = `(${capture})`;
	return `${capture}${v}`;
};

regularExpressionGenerator.forBlock['atom_disjunction'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const capture = generator.statementToCode(block, 'capture');
	return `|${capture}`;
};

regularExpressionGenerator.forBlock['atom_character_class'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const n = block.getFieldValue('negate') == 'FALSE';

	// const capture = generator.statementToCode( block, 'capture' );
	return `[${n ? '' : '^'}]`;
};

regularExpressionGenerator.forBlock['atom_capturing_group'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const capture = generator.statementToCode(block, 'capture');
	return `(${block.getFieldValue('negate') == 'FALSE' ? '' : '?:'}${capture})`;
};

regularExpressionGenerator.forBlock['atom_flag_modifier'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const rows = getRegexFlagModifierRows(block);
	const enabled = rows
		.filter((row) => row.mode === 'enable')
		.map((row) => row.flag)
		.join('');
	const disabled = rows
		.filter((row) => row.mode === 'disable')
		.map((row) => row.flag)
		.join('');
	const capture = generator.statementToCode(block, 'capture');
	const flags = `${enabled}${disabled}`;
	if (!flags || new Set(flags).size !== flags.length) return `(?:${capture})`;
	return `(?${enabled}${disabled ? `-${disabled}` : ''}:${capture})`;
};

regularExpressionGenerator.forBlock['atom_named_capturing_group'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const back_name = block.getFieldValue('back_name');
	const capture = generator.statementToCode(block, 'capture');
	return `(?<${back_name}>${capture})`;
};

regularExpressionGenerator.forBlock['atom_backreference'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const ref = block.getFieldValue('backref');
	return `\\${ref}`;
};
regularExpressionGenerator.forBlock['atom_named_backreference'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const back_name = block.getFieldValue('back_name');
	return `\\k<${back_name}>`;
};

regularExpressionGenerator.forBlock['atom_wildcard'] = (block: Blockly.Block) => '.';

/* ----- Assertions ----- */
regularExpressionGenerator.forBlock['assertion_start'] = (block: Blockly.Block) => '^';
regularExpressionGenerator.forBlock['assertion_end'] = (block: Blockly.Block) => '$';
regularExpressionGenerator.forBlock['assertion_lookahead'] = (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) =>
	`(?${block.getFieldValue('negate') == 'FALSE' ? '=' : '!'}${generator.statementToCode(block, 'capture')})`; // TODO captureize
regularExpressionGenerator.forBlock['assertion_lookbehind'] = (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) =>
	`(?<${block.getFieldValue('negate') == 'FALSE' ? '=' : '!'}${generator.statementToCode(block, 'capture')})`; // TODO captureize
regularExpressionGenerator.forBlock['assertion_word_boundary'] = (block: Blockly.Block) =>
	`\\${block.getFieldValue('negate') == 'FALSE' ? 'b' : 'B'}`;

/* ----- Flags ----- */
regularExpressionGenerator.forBlock['flag_generate_indices'] = (block: Blockly.Block) => 'd';
regularExpressionGenerator.forBlock['flag_global'] = (block: Blockly.Block) => 'g';
regularExpressionGenerator.forBlock['flag_case_insensitive'] = (block: Blockly.Block) => 'i';
regularExpressionGenerator.forBlock['flag_multiline'] = (block: Blockly.Block) => 'm';
regularExpressionGenerator.forBlock['flag_wildcard_all'] = (block: Blockly.Block) => 's';
regularExpressionGenerator.forBlock['flag_unicode'] = (block: Blockly.Block) => 'u';
regularExpressionGenerator.forBlock['flag_modern_unicode'] = (block: Blockly.Block) => 'v';
regularExpressionGenerator.forBlock['flag_sticky'] = (block: Blockly.Block) => 'y';

/* ----- "Other Features" ----- */

/* ----- Escape sequences ----- */
regularExpressionGenerator.forBlock['character_literal'] = function (
	block: Blockly.Block,
	generator: Blockly.CodeGenerator
) {
	const literal = block.getFieldValue('v');
	// TODO, escape bad characters

	// The following characters are syntax characters in regular expressions, and they cannot appear as literal characters:

	//   ^, $
	//   \
	//   .
	//   *, +, ?, {, }
	//   (, )
	//   [, ]
	//   |

	return [literal, Order.ATOMIC];
};
regularExpressionGenerator.forBlock['character_digit'] = (block: Blockly.Block) => [
	`\\${block.getFieldValue('negate') == 'FALSE' ? 'd' : 'D'}`,
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_word'] = (block: Blockly.Block) => [
	`\\${block.getFieldValue('negate') == 'FALSE' ? 'w' : 'W'}`,
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_whitespace'] = (block: Blockly.Block) => [
	`\\${block.getFieldValue('negate') == 'FALSE' ? 's' : 'S'}`,
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_form_feed'] = (block: Blockly.Block) => [
	'\\f',
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_new_line'] = (block: Blockly.Block) => [
	'\\n',
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_carriage_return'] = (block: Blockly.Block) => [
	'\\r',
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_tab'] = (block: Blockly.Block) => [
	'\\t',
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_line_tab'] = (block: Blockly.Block) => [
	'\\v',
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_null'] = (block: Blockly.Block) => [
	'\\0',
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_control'] = (block: Blockly.Block) => [
	`\\c${block.getFieldValue('cc')}`,
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_hex'] = (block: Blockly.Block) => [
	`\\x${block.getFieldValue('h')}`,
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_unicode'] = (block: Blockly.Block) => [
	`\\u${block.getFieldValue('u')}`,
	Order.ATOMIC
];
regularExpressionGenerator.forBlock['character_unicode_property'] = (block: Blockly.Block) => {
	const propertyName = block.getFieldValue('property')?.trim();
	if (!propertyName || !isValidUnicodePropertyName(propertyName)) return ['', Order.ATOMIC];

	let property = propertyName;
	if (isNonBinaryUnicodeProperty(propertyName)) {
		const value = block.getFieldValue('property_value')?.trim();
		if (!isValidUnicodePropertyValue(propertyName, value)) return ['', Order.ATOMIC];
		property = `${propertyName}=${value}`;
	}

	return [`\\${block.getFieldValue('negate') == 'FALSE' ? 'p' : 'P'}{${property}}`, Order.ATOMIC];
};
export default regularExpressionGenerator;
