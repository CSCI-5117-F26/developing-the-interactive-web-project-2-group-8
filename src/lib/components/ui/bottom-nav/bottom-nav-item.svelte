<script lang="ts" module>
	import { sidebarMenuButtonVariants } from '../sidebar/sidebar-menu-button.svelte';
	import type { VariantProps } from 'tailwind-variants';

	export type BottomNavMenuButtonVariant = VariantProps<
		typeof sidebarMenuButtonVariants
	>['variant'];

	const activeVariantClasses: Record<NonNullable<BottomNavMenuButtonVariant>, string> = {
		default:
			'data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-active:border-sidebar-ring',
		outline:
			'data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-active:border-sidebar-ring',
		red: 'data-active:bg-red-500 data-active:text-red-400 data-active:stroke-red-400 data-active:border-red-300',
		yellow:
			'data-active:bg-yellow-500 data-active:text-yellow-400 data-active:stroke-yellow-400 data-active:border-yellow-200',
		green:
			'data-active:bg-green-500 data-active:text-green-400 data-active:stroke-green-400 data-active:border-green-300',
		cyan: 'data-active:bg-cyan-500 data-active:text-cyan-400 data-active:stroke-cyan-400 data-active:border-cyan-300',
		blue: 'data-active:bg-blue-500 data-active:text-blue-400 data-active:stroke-blue-400 data-active:border-blue-300',
		magenta:
			'data-active:bg-magenta-500 data-active:text-magenta-400 data-active:stroke-magenta-400 data-active:border-magenta-300'
	};
</script>

<script lang="ts">
	import { page } from '$app/state';
	import { cn } from '#lib/utils.js';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	let {
		href,
		class: className,
		isActive,
		variant = 'default',
		children,
		...restProps
	}: HTMLAttributes<HTMLAnchorElement> & {
		href: string;
		class?: string;
		variant?: BottomNavMenuButtonVariant;
		isActive?: boolean;
		children?: Snippet;
	} = $props();

	let active = $derived(
		isActive ?? page.url.pathname === (href.startsWith('/') ? href : `/${href}`)
	);
</script>

<a
	{href}
	class={cn(
		sidebarMenuButtonVariants({ variant }),
		activeVariantClasses[variant ?? 'default'],
		'group flex aspect-square h-auto w-auto max-w-16 flex-1 flex-col items-center justify-center gap-1 border-2 border-transparent text-center text-[10px] font-medium transition-colors duration-200 data-active:border-2',
		className
	)}
	data-active={active ? true : undefined}
	data-sidebar="menu-button"
	aria-current={active ? 'page' : undefined}
	{...restProps}
>
	{@render children?.()}
</a>
