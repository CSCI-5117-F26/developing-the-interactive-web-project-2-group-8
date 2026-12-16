<<<<<<< HEAD
<script lang="ts">
	import { resolve } from '$app/paths';
	import { Button } from '#lib/components/ui/button';
</script>

<<<<<<< HEAD
<Login callback="/match" />

<!-- <ToolPanel>
	<ToolIcon ctx={ToolTypes.Match}>
		<Iconmtch></Iconmtch>
	</ToolIcon>
	<ToolIcon ctx={ToolTypes.Substitution}><Iconsubs></Iconsubs></ToolIcon>
	<ToolIcon ctx={ToolTypes.Extraction}><Iconextr></Iconextr></ToolIcon>
	<div></div>
	<ToolIcon ctx={ToolTypes.MyLibrary} needAuth><Iconmylb></Iconmylb></ToolIcon>
	<ToolIcon ctx={ToolTypes.Pipeline} needAuth><Iconpipl></Iconpipl></ToolIcon>

	<ToolIcon ctx={ToolTypes.Account} needAuth><Iconacct></Iconacct></ToolIcon>
</ToolPanel> -->

<!-- <WorkspaceContainer>
	<BlocklyEditor {options} bind:codeOutput={message} bind:workspace></BlocklyEditor>
	<div style="background-color:blue"></div>
</WorkspaceContainer> -->

<!-- <div>{message}</div> -->

<!-- <Button>Click me</Button> -->

<style>
</style>
=======
<div
	class="mx-auto flex min-h-svh max-w-xl flex-col items-center justify-center gap-4 px-6 py-12 text-center"
>
	<h1 class="text-4xl font-semibold text-primary-foreground">RegExtra</h1>
	<p>
		Build regular expressions with blocks, test them on your text, and save them to your library.
	</p>
	<Button href={resolve('/login')} variant="outline">Login</Button>
</div>
>>>>>>> 7c678a9 (hopefully fixing merge conflicts)
=======
<!-- The root page redirects to Match in +page.ts. -->
>>>>>>> 2f68c28 (removing splash page + login reqs for match, substitution, extraction, and explore)
