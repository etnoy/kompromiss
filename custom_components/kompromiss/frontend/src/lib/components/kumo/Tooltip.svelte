<script lang="ts">
  import type { Snippet } from "svelte";

  // Kumo's tooltip portals to document.body, outside the panel's shadow root,
  // where none of the panel's styles apply. The build swaps it for this
  // passthrough, which renders the trigger without a tooltip.
  let { trigger }: { trigger?: Snippet<[Record<string, never>]> } = $props();
</script>

{@render trigger?.({})}
