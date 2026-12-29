<script lang="ts">
    import Page from '#lib/components/Page.svelte';
    import Section from '#lib/components/Section.svelte';
    import { resolve } from '$app/paths';
    import { DateTime } from 'luxon';
    import type { ObservationRequestStatus } from '#lib/types/across/index.ts';
    import Pagination from '#lib/components/Pagination.svelte';

    let { data } = $props();

    let currentPage = $derived(Number(data.obsreqs.page) || 1);
    let totalPages = $derived(data.obsreqs.totalPages || 1);

    const statusStyles: Record<ObservationRequestStatus, { bg: string; icon: string }> = {
        accepted: { bg: 'bg-success', icon: 'bx-check-circle' },
        rejected: { bg: 'bg-error', icon: 'bx-x-circle' },
        warning: { bg: 'bg-warning', icon: 'bx-alert-triangle' },
        pending: { bg: 'bg-nasa-blue-lite', icon: 'bx-hourglass' },
        archived: { bg: 'bg-base-300', icon: 'bx-archive' },
    };
</script>

<Page title="Observation Requests" icon="binocular">
    <Section>
        <div class="lg:w-5/6 xl:w-3/4 self-center">
            <div class="lg:w-5/6 xl:w-3/4 self-center">
                <ul class="list bg-base-100 shadow-md gap-2">
                    <li class="mb-2 border-b border-base-300">
                        <div class="p-4 pb-0 text-xl tracking-wide">Status Legend</div>
                        <div class="p-5 flex gap-4 flex-wrap">
                            {#each Object.keys(statusStyles) as status}
                                <div class="flex items-center gap-1">
                                    {@render statusIcon(status as ObservationRequestStatus)}
                                    <div class="whitespace-nowrap text-base">
                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                    </div>
                                </div>
                            {/each}
                        </div>
                    </li>

                    {#each data.obsreqs.items as obsreq}
                        <li class="list-row grid-cols-[3rem_1fr_3rem]">
                            {@render statusIcon(obsreq.status)}

                            <details class="collapse collapse-arrow bg-base-100 border-base-300 border">
                                <summary class="collapse-title font-semibold grid grid-cols-3">
                                    <div>
                                        {obsreq.object_name}
                                        <p>{obsreq.id}</p>
                                    </div>
                                    <div class="grid grid-cols-1 text-center">
                                        <div>{obsreq.telescope.name}</div>
                                    </div>
                                    <div class="text-end">
                                        {@render dateRangeBlock('begin', obsreq.observation_window.begin)}

                                        {#if obsreq.observation_window.end}
                                            {@render dateRangeBlock('end', obsreq.observation_window.end)}
                                        {/if}
                                    </div>
                                </summary>

                                <!-- COLLAPSED CONTENT -->
                                <div class="collapse-content text-sm">
                                    <div>
                                        <div class="font-semibold">
                                            RA: <span class="font-normal">{obsreq.object_coordinates.ra}</span>
                                        </div>
                                        <div class="font-semibold">
                                            DEC: <span class="font-normal">{obsreq.object_coordinates.dec}</span>
                                        </div>
                                        <div class="font-semibold">
                                            Exposure Time (s): <span class="font-normal">{obsreq.exposure_time}</span>
                                        </div>
                                        <div class="font-semibold">
                                            Instrument: <span class="font-normal">{obsreq.instrument.name}</span>
                                        </div>
                                        <div class="font-semibold">
                                            Submitted By: <span class="font-normal"
                                                >{#if obsreq.submitted_by}{obsreq.submitted_by}{:else}<span class="font-bold bg-black"
                                                        >REDACTED</span
                                                    >{/if}</span
                                            >
                                        </div>
                                    </div>
                                </div>
                                <!-- COLLAPSED CONTENT END -->
                            </details>

                            <div class="flex justify-center self-center">
                                {#if obsreq.canEdit}
                                    <a
                                        aria-label="View Observation Request"
                                        href={resolve(`observation-requests/${obsreq.id}/edit`)}
                                        class="btn text-3xl"
                                    >
                                        <span class="bx bx-edit"></span>
                                    </a>
                                {:else}
                                    <a
                                        aria-label="View Observation Request"
                                        href={resolve(`observation-requests/${obsreq.id}`)}
                                        class="btn text-3xl"
                                    >
                                        <span class="bx bx-eye"></span>
                                    </a>
                                {/if}
                            </div>
                        </li>
                    {/each}
                </ul>
            </div>
        </div>
    </Section>
</Page>

{#snippet dateRangeBlock(id: 'begin' | 'end', date: string)}
    <div>
        {id.charAt(0).toUpperCase() + id.slice(1)}:
        <span class="font-normal">
            {DateTime.fromISO(date, {
                zone: 'utc',
            }).toLocaleString(DateTime.DATETIME_SHORT_WITH_SECONDS)}
        </span>
    </div>
{/snippet}

{#snippet statusIcon(status: ObservationRequestStatus)}
    <div class="text-3xl p-1 flex items-center justify-center {statusStyles[status].bg}">
        <div class="bx {statusStyles[status].icon}"></div>
    </div>
{/snippet}
