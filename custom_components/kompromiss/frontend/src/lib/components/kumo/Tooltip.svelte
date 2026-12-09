<script lang="ts">
  import type { Snippet } from "svelte";

  let { trigger }: { trigger?: Snippet<[Record<string, never>]> } = $props();
</script>

{@render trigger?.({})}
