<script lang="ts">
	import * as Resizable from '#lib/components/ui/resizable/index.ts';
	import { IsMobile } from '#lib/hooks/is-mobile.svelte.js';

	const isMobile = new IsMobile();
	let paneDirection: 'vertical' | 'horizontal' = $derived(
		isMobile.current ? 'vertical' : 'horizontal'
	);
</script>

<Resizable.PaneGroup direction={paneDirection}>
	<Resizable.Pane defaultSize={40}>
		<div class="flex h-full items-center justify-center p-6">
			<span class="font-semibold">uh idk yet :) -tayler</span>
		</div>
	</Resizable.Pane>
	<!-- <Resizable.Handle withHandle /> -->
	<!-- <Resizable.Pane defaultSize={30}>
		<div class="flex h-full items-center justify-center p-6">
			<span class="font-semibold">Token Viewer, with a text input on the top</span>
		</div>
	</Resizable.Pane>
	<Resizable.Handle withHandle />
	<Resizable.Pane defaultSize={30}>
		<div class="flex h-full items-center justify-center p-6">
			<span class="font-semibold">Text Area?</span>
		</div>
	</Resizable.Pane> -->
	<!-- LETS GET GOING!!!!-->
</Resizable.PaneGroup>

<style>
</style>
