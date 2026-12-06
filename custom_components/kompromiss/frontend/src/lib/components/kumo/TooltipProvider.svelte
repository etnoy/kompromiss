<script lang="ts">
  import type { Snippet } from "svelte";

  // Passthrough for Kumo's tooltip provider; see Tooltip.svelte.
  let { children }: { children?: Snippet } = $props();
</script>

{@render children?.()}
