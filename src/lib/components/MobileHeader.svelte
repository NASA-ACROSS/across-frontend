<script lang="ts">
    import type { Header, Link } from '#lib/types/navigation.js';

    interface Props {
        header: Header;
    }

    let { header }: Props = $props();
</script>

{#snippet Link(link: Link)}
    <li>
        <a
            class="hover:underline decoration-dashed underline-offset-4"
            data-sveltekit-preload-data="tap"
            target={link.newTab === true ? '_blank' : ''}
            rel={link.rel ? link.rel : ''}
            href={link.href}
        >
            {link.label}
        </a>
    </li>
{/snippet}

<!--
    Svelte 5 migration: this branch used to wrap its contents in a second <li>
    nested directly inside this one. Svelte 5 rejects invalid HTML nesting because
    hydration assumes the server-rendered markup survives in the browser, and browsers
    "repair" <li>-inside-<li> by hoisting it out. The inner <li> was redundant anyway:
    <p> + <ul> is daisyUI's expected shape for a menu item with a submenu.
-->
<li class="text-primary-content">
    {#if header.links}
        <p class=" hover:cursor-default">{header.label}</p>
        <ul class="p-2 font-small">
            {#each header.links as link}
                {@render Link(link)}
            {/each}
        </ul>
    {:else}
        <ul>
            {@render Link(header)}
        </ul>
    {/if}
</li>
