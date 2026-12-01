<script>
    import Alert from '#lib/components/Alert.svelte';
    import { resolve } from '$app/paths';
</script>

<Alert vertical>
    <p>
        An account is <span class="font-bold">not</span> required to retrieve data from ACROSS. Please read about our
        <a href={resolve('/about')} class="link font-normal">Open-Data Policy</a>
        for more details.
    </p>
</Alert>
