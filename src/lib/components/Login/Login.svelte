<script lang="ts">
  import type { Snippet } from "svelte";
  import { authClient } from "#lib/auth.client.ts";
  import * as Card from "#lib/components/ui/card/index.ts";
  import { goto } from "$app/navigation";
  import { resolve } from "$app/paths";
  import type { PathnameWithSearchOrHash } from "$app/types";
	import { Toggle } from "#lib/components/ui/toggle/index.js";
	import Input from "#lib/components/ui/input/input.svelte";
  import * as Field from "#lib/components/ui/field/index.js";
  import { Button } from "#lib/components/ui/button/index.js";
  import { cn } from "#lib/utils.js";

  let {
    callback,
    onSuccess,
    class: className = "flex justify-center mt-40",
    footer
  }: {
    // Route to nav to
    callback?: string;
    // Process to run after login
    onSuccess?: () => void | Promise<void>;
    // Class for wrapper
    class?: string;
    // Any extra content for footer.
    footer?: Snippet;
  } = $props();

  let name = $state('');
  let email = $state('');
  let password = $state('');
  let create = $state(false);

  const session = authClient.useSession();
  const label = $derived(create ? "Existing User": "Create New Account" );

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, create })
    });
    if (response.ok) {
      // Login happened server-side, so tell the client session store to reload.
      await $session.refetch();
      password = '';
      await onSuccess?.();
      if (callback) {
        goto(resolve(callback as PathnameWithSearchOrHash));
      }
    } else {
      const { message } = await response.json();
      alert(message);
    }
  }
</script>
<div class={cn(className)}>
  <Card.Root class="w-full max-w-md">
    <Card.Header class="text-center">
      <Card.Title class="text-primary text-3xl font-bold">RegExtra</Card.Title>
      <Card.Description>
        A web application allowing users to create and manage regular expressions. Please log in or create an account to save your work.
      </Card.Description>
    </Card.Header>
    <Card.Content>
      <div class="text-center">
        <Toggle variant="outline" aria-label="Toggle create user" bind:pressed={create}>
          {label}
        </Toggle>
      </div>
      <div class="w-full max-w-md">
        <form onsubmit={submit}>
          <Field.Group>
            <Field.Set>
              <Field.Legend>{create ? 'Please Sign Up' : 'Please Log In'}</Field.Legend>
              <Field.Description>
                {create ? 'Enter your unique email, password, and username.' : 'Enter your username and password.' }</Field.Description>
              <Field.Group>
                {#if create}
                <Field.Field>
                  <Field.Label for="sign-up-username">Username:</Field.Label>
                  <Input id="sign-up-username" placeholder='Username' bind:value={name} required />
                  <Field.Description>Enter your username.</Field.Description>
                </Field.Field>
                {/if}
                <Field.Field>
                  <Field.Label for="email">Email:</Field.Label>
                  <Input id="email" placeholder='Email' bind:value={email} required />
                  <Field.Description>Enter your email.</Field.Description>
                </Field.Field>
                <Field.Field>
                  <Field.Label for="password">Password:</Field.Label>
                  <Input id="password" type="password" placeholder='Password' bind:value={password} required />
                  <Field.Description>Enter your password.</Field.Description>
                </Field.Field>
              </Field.Group>
            </Field.Set>
            <Field.Field orientation="horizontal">
              <Button type="submit">{create ? 'Sign Up' : 'Log In'}</Button>
              {@render footer?.()}
            </Field.Field>
          </Field.Group>
        </form>
      </div>
    </Card.Content>
  </Card.Root>
</div>
