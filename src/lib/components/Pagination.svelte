<script lang="ts">
    import { beforeNavigate, afterNavigate } from '$app/navigation';
    import Spinner from './Spinner.svelte';

    interface Props {
        id?: string;
        currentPage?: number;
        totalPages?: number;
        numButtons?: number;
        searchParams: URLSearchParams;
    }

    const symbols = {
        first: '<<',
        back: '<',
        next: '>',
        last: '>>',
    };

    let { id = '', currentPage = 1, totalPages = 1, numButtons = 4, searchParams }: Props = $props();

    // Track if we're currently navigating
    let isLoading = $state(false);
    const testId = $derived(id ? `Pagination:${id}` : 'Pagination');

    beforeNavigate(({ shallow, type }) => {
        if (shallow && type === 'goto') return;

        isLoading = true;
    });

    afterNavigate(({ shallow, type }) => {
        if (shallow && type === 'goto') return;

        isLoading = false;
    });

    // Make all hrefs reactive to searchParams, currentPage, and totalPages changes
    const firstPageHref = $derived(buildHref(1, searchParams));
    const prevPageHref = $derived(buildHref(currentPage - 1, searchParams));
    const nextPageHref = $derived(buildHref(currentPage + 1, searchParams));
    const lastPageHref = $derived(buildHref(totalPages, searchParams));
    const pagesArray = $derived(createPagesArray(currentPage, totalPages, numButtons));
    const pageHrefs = $derived(
        pagesArray.map((pageNum) => ({
            pageNum,
            href: buildHref(pageNum, searchParams),
        }))
    );

    function buildHref(newPage: number, params: URLSearchParams): string {
        const newParams = new URLSearchParams(params);
        ``;
        newParams.set('page', newPage.toString());
        return `?${newParams.toString()}`;
    }

    function createPagesArray(currentPage: number, totalPages: number, numButtons: number): number[] {
        let pagesBefore = Math.floor(numButtons / 2);
        let pagesAfter = Math.ceil(numButtons / 2);

        let start = currentPage - pagesBefore;
        if (start < 1) {
            start = 1;
        }
        let end = currentPage + pagesAfter;
        if (end > totalPages) {
            end = totalPages;
            pagesAfter = end - currentPage;
        }

        const length = Math.min(totalPages, pagesBefore + 1 + pagesAfter);

        return Array.from({ length }, (_, i) => start + i);
    }
</script>

<div data-testid={testId} class="flex items-center gap-2">
    {#if isLoading}
        <Spinner />
    {/if}

    <a
        data-testid={testId + ':first'}
        data-sveltekit-reset="false"
        data-sveltekit-preload-data="false"
        class="btn btn-sm {currentPage == 1 ? 'pointer-events-none cursor-not-allowed' : ''} {isLoading
            ? 'pointer-events-none cursor-wait'
            : ''}"
        href={firstPageHref}
        aria-disabled={currentPage == 1 || isLoading}>{symbols.first}</a
    >

    <a
        data-testid={testId + ':prev'}
        data-sveltekit-reset="false"
        data-sveltekit-preload-data="false"
        class="btn btn-sm {currentPage == 1 ? 'pointer-events-none cursor-not-allowed' : ''} {isLoading
            ? 'pointer-events-none cursor-wait'
            : ''}"
        href={prevPageHref}
        aria-disabled={currentPage == 1 || isLoading}>{symbols.back}</a
    >

    {#each pageHrefs as { pageNum, href }}
        {#if pageNum == currentPage}
            <span class="btn btn-sm btn-active">
                {currentPage}
            </span>
        {:else}
            <a
                data-testid={testId + ':currentPage'}
                data-sveltekit-reset="false"
                data-sveltekit-preload-data="false"
                class="btn btn-sm {isLoading ? 'pointer-events-none cursor-wait' : ''}"
                {href}
                aria-disabled={isLoading}
            >
                {pageNum}
            </a>
        {/if}
    {/each}

    <a
        data-testid={testId + ':next'}
        data-sveltekit-reset="false"
        data-sveltekit-preload-data="false"
        class="btn btn-sm {currentPage == totalPages ? 'pointer-events-none cursor-not-allowed' : ''} {isLoading
            ? 'pointer-events-none cursor-wait'
            : ''}"
        href={nextPageHref}
        aria-disabled={currentPage == totalPages || isLoading}>{symbols.next}</a
    >

    <a
        data-testid={testId + ':last'}
        data-sveltekit-reset="false"
        data-sveltekit-preload-data="false"
        class="btn btn-sm {currentPage == totalPages ? 'pointer-events-none cursor-not-allowed' : ''} {isLoading
            ? 'pointer-events-none cursor-wait'
            : ''}"
        href={lastPageHref}
        aria-disabled={currentPage == totalPages || isLoading}>{symbols.last}</a
    >
</div>
