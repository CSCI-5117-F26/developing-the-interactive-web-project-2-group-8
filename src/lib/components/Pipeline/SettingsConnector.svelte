<script lang="ts">
	import { onMount } from 'svelte';

	// https://developer.mozilla.org/en-US/docs/Web/API/Element/getBoundingClientRect

	type SettingsConnectorProps = {
		step: () => HTMLElement | undefined;
		// Scrolling list step is in keeps the lines inside it when the step is scrolled away.
		viewport: () => HTMLElement | undefined;
		settings: () => HTMLElement | undefined;
		style: string;
	};
	let { step, viewport, settings, style }: SettingsConnectorProps = $props();

	let svg: SVGSVGElement;
	let shape = $state({ top: '', bottom: '', area: '' });

	function update() {
		const stepRect = step()?.getBoundingClientRect();
		const viewRect = viewport()?.getBoundingClientRect();
		const settingsRect = settings()?.getBoundingClientRect();
		if (
			!stepRect ||
			!viewRect ||
			!settingsRect ||
			!settingsRect.width ||
			!settingsRect.height ||
			stepRect.bottom <= viewRect.top ||
			stepRect.top >= viewRect.bottom ||
			stepRect.right > settingsRect.left
		) {
			if (shape.top) shape = { top: '', bottom: '', area: '' };
			return;
		}

		const origin = svg.getBoundingClientRect();
		const x1 = Math.min(stepRect.right, viewRect.right) - origin.left;
		const middle = stepRect.top + stepRect.height / 2;
		const y1 = Math.min(Math.max(middle, viewRect.top), viewRect.bottom) - origin.top;
		const x2 = settingsRect.left - origin.left;
		const yTop = settingsRect.top - origin.top;
		const yBottom = settingsRect.bottom - origin.top;
		const bend = (x1 + x2) / 2;

		const top = `M ${x1} ${y1} C ${bend} ${y1} ${bend} ${yTop} ${x2} ${yTop}`;
		if (top === shape.top && shape.bottom.endsWith(` ${yBottom}`)) return;
		shape = {
			top,
			bottom: `M ${x1} ${y1} C ${bend} ${y1} ${bend} ${yBottom} ${x2} ${yBottom}`,
			area: `${top} L ${x2} ${yBottom} C ${bend} ${yBottom} ${bend} ${y1} ${x1} ${y1} Z`
		};
	}

	// Need to check every frame because ends must move with scrolling, pane resizing, drag and drop.
	onMount(() => {
		let frame = requestAnimationFrame(function tick() {
			update();
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<svg
	bind:this={svg}
	{style}
	data-settings-connector
	class="pointer-events-none absolute inset-0 z-20 size-full overflow-hidden"
	aria-hidden="true"
>
	<path d={shape.area} fill="var(--mode-color)" opacity="0.05" />
	{#each [shape.top, shape.bottom] as d, i (i)}
		<path {d} fill="none" stroke="var(--mode-color)" stroke-width="1" />
	{/each}
</svg>
