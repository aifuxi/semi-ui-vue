<script setup lang="ts">
defineProps<{ name: 'icons' | 'theme' | 'night' | 'chat' }>();
</script>

<template>
  <svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">
    <g v-if="name === 'icons'">
      <rect x="4" y="4" width="17" height="17" rx="4" />
      <circle cx="35" cy="12.5" r="8.5" opacity=".42" />
      <path d="M12.5 25 23 43H2Z" opacity=".42" />
      <rect x="27" y="27" width="16" height="16" rx="3" transform="rotate(45 35 35)" />
    </g>
    <g v-else-if="name === 'theme'">
      <rect x="5" y="29" width="40" height="14" rx="3" opacity=".25" />
      <rect
        x="5"
        y="29"
        width="40"
        height="14"
        rx="3"
        transform="rotate(-42 12 36)"
        opacity=".55"
      />
      <rect x="5" y="3" width="14" height="40" rx="3" />
      <circle cx="12" cy="36" r="2.3" fill="var(--semi-color-bg-1)" />
      <path d="M5 14H19M5 24H19" stroke-width="2" />
    </g>
    <g v-else-if="name === 'night'">
      <circle cx="24" cy="24" r="21" opacity=".2" />
      <path d="M24 3a21 21 0 0 0 0 42Z" />
      <path d="M33 12a11 11 0 0 0 7 15 10 10 0 1 1-7-15Z" />
    </g>
    <g v-else>
      <path d="M20 18h21q4 0 4 4v20l-7-5H20q-4 0-4-4V22q0-4 4-4" opacity=".35" />
      <path d="M8 6h22q5 0 5 5v14q0 5-5 5H11l-8 6V11q0-5 5-5" />
      <path d="M10 15h18M10 21h12" stroke-width="2.5" />
    </g>
  </svg>
</template>

<style scoped>
svg {
  color: var(--semi-color-primary);
}
path[stroke-width] {
  stroke: var(--semi-color-bg-1);
}
</style>
