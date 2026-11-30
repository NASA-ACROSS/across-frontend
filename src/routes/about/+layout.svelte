<script lang="ts">
    import { page } from '$app/state';
    import { resolve } from '$app/paths';
    import type { RouteId } from '$app/types';
    import Page from '#lib/components/Page.svelte';
    import type { Snippet } from 'svelte';

    interface Props {
        children?: Snippet;
    }

    let { children }: Props = $props();

    type AboutRoute = Extract<RouteId, '/about' | `/about/${string}`>;
    type SidebarLink = { href: AboutRoute; label: string };
    type Subsection = { href: `#${string}`; label: string };
    type SidebarItem = SidebarLink & { subsections?: Subsection[] };

    const aboutLinks: SidebarItem[] = [
        { href: '/about', label: 'About' },
        {
            href: '/about/data-models',
            label: 'Data Models',
            subsections: [
                { href: '#observatories', label: 'Observatories' },
                { href: '#schedules', label: 'Schedules' },
                { href: '#units', label: 'Units & Conventions' },
            ],
        },
        { href: '/about/data-ingestion', label: 'Data Ingestion' },
        {
            href: '/about/tools',
            label: 'Tools & Code',
            subsections: [
                { href: '#visibility-calculator', label: 'Visibility Calculator' },
                { href: '#query-portals', label: 'Query Portals' },
                { href: '#python-libraries', label: 'Python Libraries' },
            ],
        },
        { href: '/about/code-of-conduct', label: 'Code of Conduct' },
        { href: '/about/contributing', label: 'Contributing' },
    ];

    let activeLink = $derived(page.route.id);
</script>

<Page showMenu={true}>
    {#snippet menu()}
        <div data-testid="about-sidebar" class="sticky top-4 self-start drawer drawer-open lg:mt-16">
            <input id="about-drawer" type="checkbox" class="drawer-toggle" />
            <div class="drawer-content z-10 w-full">
                <label for="about-drawer" aria-label="close sidebar" class="drawer-overlay"></label>
                <ul class="menu menu-lg p-0 divide-y divide-base-300/70 w-full">
                    {#each aboutLinks as link}
                        <li class="first:border-t last:border-b border-base-300/70 w-full">
                            <a
                                data-sveltekit-preload-data="tap"
                                href={resolve(link.href)}
                                class={activeLink === link.href ? 'active font-semibold border-l-4 border-nasa-blue' : ''}
                            >
                                {link.label}
                            </a>
                            {#if link.subsections && activeLink === link.href}
                                <ul class="w-full divide-y divide-base-300/70">
                                    {#each link.subsections as subsection}
                                        <li class="first:border-t border-base-300/70">
                                            <a href={`${resolve(link.href)}${subsection.href}`} class="text-[.95rem] pl-4">
                                                {subsection.label}
                                            </a>
                                        </li>
                                    {/each}
                                </ul>
                            {/if}
                        </li>
                    {/each}
                </ul>
            </div>
        </div>
    {/snippet}

    {@render children?.()}
</Page>
