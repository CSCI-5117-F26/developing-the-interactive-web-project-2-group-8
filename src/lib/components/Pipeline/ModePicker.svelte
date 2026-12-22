<script lang="ts">
	import { getContext } from 'svelte';
	import { Funnel, Replace } from '@lucide/svelte';
	import * as RadioGroup from '#lib/components/ui/radio-group/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { modeStyle, type StepMode } from '#lib/pipeline.ts';
	import { themeContext, type ActiveTheme } from '#lib/themes.ts';

	let { mode, onchange }: { mode: StepMode; onchange: (mode: StepMode) => void } = $props();

	const readTheme = getContext<(() => ActiveTheme) | undefined>(themeContext);
	const id = $props.id();
	const modes = [
		{ value: 'substitution', label: 'Substitution', Icon: Replace },
		{ value: 'extraction', label: 'Extraction', Icon: Funnel }
	] as const;
</script>

<RadioGroup.Root
	aria-label="Use regex as"
	class="flex flex-wrap gap-x-6 gap-y-3"
	bind:value={() => mode, (value) => onchange(value as StepMode)}
>
	{#each modes as { value, label, Icon } (value)}
		<div class="flex items-center gap-2" style={modeStyle(value, readTheme?.())}>
			<RadioGroup.Item
				{value}
				id="{id}-{value}"
				class="cursor-pointer data-checked:border-(--mode-color)"
			/>
			<Label for="{id}-{value}" class="cursor-pointer max-md:min-h-11">
				<Icon class="size-4 text-(--mode-color)" />
				{label}
			</Label>
		</div>
	{/each}
</RadioGroup.Root>
