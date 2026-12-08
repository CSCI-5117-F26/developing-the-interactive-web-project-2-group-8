<script lang="ts">
    import * as AlertDialog from "#lib/components/ui/alert-dialog/index.ts";
    import * as InputGroup from "#lib/components/ui/input-group/index.ts";

    let { open = $bindable(false), session } = $props()

    let draft = $state('')

	async function delete_account() {
        const response = await fetch('/api/account', { 
			method: 'DELETE', 
			headers: { 'Content-Type': 'application/json' },
      		body: JSON.stringify({ password:draft })
		 });
        if (response.ok) {
            // Changes to reflect new name, may need to check
            await $session.refetch();
			open=false
        } else {
            const { message } = await response.json();
            alert(message);
        }
    }
</script>

<AlertDialog.Root bind:open>
    <AlertDialog.Content>
		<AlertDialog.Header >
			<AlertDialog.Title style="color:var(--destructive)">Account Will Be Deleted Forever</AlertDialog.Title>
			<AlertDialog.Description>
				To proceed, please enter the password for {$session.data.user.name}
			</AlertDialog.Description>
		</AlertDialog.Header>
        <div class="min-w-0 items-center gap-1">
			<InputGroup.Root class="min-w-0 flex-1">
				<InputGroup.Input
					bind:value={draft}
					autocomplete="off"
					maxlength={200}
                    type="password"
					autofocus
				/>
                <!-- Maybe make a visibilty toggle -->
				<!-- <InputGroup.Addon align="inline-end">
					<span>{draft.length}/200</span>
				</InputGroup.Addon> -->
			</InputGroup.Root>
			<AlertDialog.Action
				class="shrink-0 whitespace-nowrap"
				onclick={delete_account}
				disabled={!draft.trim()}
                style="color:var(--destructive)"
			>
				Delete
			</AlertDialog.Action>
			<AlertDialog.Cancel class="shrink-0 whitespace-nowrap">Cancel</AlertDialog.Cancel>
		</div>
    </AlertDialog.Content>
</AlertDialog.Root>