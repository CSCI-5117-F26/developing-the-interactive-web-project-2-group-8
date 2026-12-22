<script lang="ts">
	import * as Sheet from '#lib/components/ui/sheet/index.ts';
	import { Button } from '#lib/components/ui/button';
	import Input from '#lib/components/ui/input/input.svelte';
	import {
		minimumTextContrast,
		paletteContrast,
		defaultCustomColors,
		themePresets,
		type SavedTheme,
		type ThemeColors,
		type ThemeSettings
	} from '#lib/themes.ts';

	let {
		open = $bindable(false),
		settings,
		signedIn,
		disabled,
		message,
		onChange
	}: {
		open?: boolean;
		settings: ThemeSettings;
		signedIn: boolean;
		disabled: boolean;
		message: string;
		onChange: (settings: ThemeSettings) => Promise<boolean>;
	} = $props();

	const colorFields: { key: keyof ThemeColors; label: string }[] = [
		{ key: 'background', label: 'Background' },
		{ key: 'text', label: 'Text' },
		{ key: 'panel', label: 'Panels and editor' },
		{ key: 'selection', label: 'Selection' }
	];

	let draft = $state<SavedTheme>();
	let error = $state('');
	let activePreset = $derived(themePresets.find((preset) => preset.id === settings.selected));
	let activeCustom = $derived(settings.savedThemes.find((theme) => theme.id === settings.selected));

	function closeSettings(isOpen: boolean) {
		if (!isOpen) draft = undefined;
	}

	async function selectTheme(event: Event & { currentTarget: HTMLSelectElement }) {
		const select = event.currentTarget;
		draft = undefined;
		if (!(await onChange({ ...settings, selected: select.value }))) {
			select.value = settings.selected;
		}
	}

	function editTheme(theme?: SavedTheme) {
		error = '';
		draft = theme
			? { ...theme, colors: { ...theme.colors } }
			: { id: '', name: '', colors: { ...defaultCustomColors } };
	}

	async function saveTheme(event: SubmitEvent) {
		event.preventDefault();
		if (!draft) return;

		const name = draft.name.trim();
		if (!name) {
			error = 'Enter a name for your theme.';
			return;
		}
		if (paletteContrast(draft.colors) < minimumTextContrast) {
			error = 'Choose text with at least 4.5:1 contrast on the background, panel, and selection.';
			return;
		}

		const saved = {
			id: draft.id || 'custom-' + crypto.randomUUID(),
			name,
			colors: { ...draft.colors }
		};
		const savedThemes = draft.id
			? settings.savedThemes.map((theme) => (theme.id === saved.id ? saved : theme))
			: [...settings.savedThemes, saved];
		if (await onChange({ selected: saved.id, savedThemes })) draft = undefined;
	}

	async function removeTheme(theme: SavedTheme) {
		const savedThemes = settings.savedThemes.filter((saved) => saved.id !== theme.id);
		if (await onChange({ selected: 'tokyo-night', savedThemes })) draft = undefined;
	}
</script>

<Sheet.Root bind:open onOpenChange={closeSettings}>
	<Sheet.Content
		class="gap-0 overflow-hidden data-[side=right]:w-full data-[side=right]:sm:max-w-md max-md:[&>[data-slot=sheet-close]]:size-11"
	>
		<Sheet.Header class="shrink-0 border-b pr-16">
			<Sheet.Title>Theme settings</Sheet.Title>
			<Sheet.Description>
				{signedIn
					? 'Your themes sync across devices and stay in this browser when you sign out.'
					: 'Guest themes are saved in this browser. Create an account to sync them.'}
			</Sheet.Description>
		</Sheet.Header>

		<fieldset
			{disabled}
			class="grid min-h-0 min-w-0 grid-cols-1 gap-4 overflow-y-auto overscroll-contain p-4"
		>
			{#if message}
				<p>{message}</p>
			{/if}
			<div class="grid gap-1">
				<label for="theme-picker">Theme</label>
				<select
					id="theme-picker"
					value={settings.selected}
					onchange={selectTheme}
					class="h-9 w-full min-w-0 cursor-pointer truncate rounded-md border border-input bg-background px-2 text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:h-11"
				>
					<optgroup label="Presets">
						{#each themePresets as preset (preset.id)}
							<option value={preset.id}>{preset.name}</option>
						{/each}
					</optgroup>
					{#if settings.savedThemes.length}
						<optgroup label="My themes">
							{#each settings.savedThemes as theme (theme.id)}
								<option value={theme.id}>{theme.name}</option>
							{/each}
						</optgroup>
					{/if}
				</select>
			</div>
			{#if activePreset}
				<a class="underline" href={activePreset.source} target="_blank" rel="noreferrer">
					Preset source
				</a>
			{/if}

			<div class="flex flex-wrap gap-2">
				<Button class="max-md:min-h-11" onclick={() => editTheme()}>Create theme</Button>
				{#if activeCustom}
					{@const theme = activeCustom}
					<Button variant="outline" class="max-md:min-h-11" onclick={() => editTheme(theme)}
						>Edit theme</Button
					>
					<Button variant="destructive" class="max-md:min-h-11" onclick={() => removeTheme(theme)}
						>Delete theme</Button
					>
				{/if}
			</div>

			{#if draft}
				<form class="grid gap-3 border-t pt-4" onsubmit={saveTheme}>
					<label class="grid gap-1">
						Theme name
						<Input bind:value={draft.name} maxlength={40} required class="max-md:min-h-11" />
					</label>
					{#each colorFields as field (field.key)}
						<label class="flex items-center justify-between gap-2">
							{field.label}
							<input
								type="color"
								class="h-8 w-12 shrink-0 cursor-pointer max-md:h-11"
								bind:value={draft.colors[field.key]}
							/>
						</label>
					{/each}
					<div
						class="rounded border p-3"
						style:background-color={draft.colors.background}
						style:color={draft.colors.text}
					>
						<div class="rounded p-2" style:background-color={draft.colors.panel}>
							Sample <span style:background-color={draft.colors.selection}>selected text</span>
						</div>
					</div>
					{#if error}
						<p class="text-destructive">{error}</p>
					{/if}
					<div class="flex flex-wrap gap-2">
						<Button type="submit" class="max-md:min-h-11">Save theme</Button>
						<Button variant="outline" class="max-md:min-h-11" onclick={() => (draft = undefined)}
							>Cancel</Button
						>
					</div>
				</form>
			{/if}
		</fieldset>
	</Sheet.Content>
</Sheet.Root>
