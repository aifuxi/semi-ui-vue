<script setup lang="ts">
defineProps<{ name: 'icons' | 'theme' | 'night' | 'chat' }>();
</script>

<template>
  <svg
    viewBox="0 0 88 76"
    fill="none"
    stroke="#161933"
    stroke-width="3"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g v-if="name === 'icons'" transform="rotate(-9 44 38)">
      <rect x="14" y="8" width="25" height="25" rx="6" fill="#4766ff" />
      <circle cx="60" cy="20.5" r="13" fill="#ffda57" />
      <path d="M26 40 41 66H11Z" fill="#55e4ad" />
      <path d="M54 40H65V48H73V59H65V67H54V59H46V48H54Z" fill="#ff795a" />
    </g>
    <g v-else-if="name === 'theme'">
      <g transform="rotate(-8 43 38)">
        <rect x="13" y="44" width="66" height="24" rx="5" fill="#fff" />
        <path d="M54 44H69V68H54Z" fill="#ffda57" />
        <g transform="rotate(-37 25 56)">
          <rect x="13" y="44" width="66" height="24" rx="5" fill="#55e4ad" />
          <path d="M49 44V68M64 44V68" />
        </g>
        <rect x="13" y="5" width="24" height="63" rx="5" fill="#fff" />
        <path d="M13 10Q13 5 18 5H32Q37 5 37 10V22H13Z" fill="#ff795a" />
        <path d="M13 22H37V39H13Z" fill="#ffb998" />
        <circle cx="25" cy="56" r="3" fill="#161933" />
      </g>
    </g>
    <g v-else-if="name === 'night'">
      <path d="M46 8A31 31 0 1 0 74 49C51 56 37 30 46 8Z" fill="#8898ff" />
      <path d="m65 5 4 12 11 4-11 4-4 12-4-12-11-4 11-4Z" fill="#ffda57" />
      <path d="M20 37Q23 41 27 38M32 45Q35 50 39 47" />
    </g>
    <g v-else>
      <path d="M55 29H65Q80 29 80 44Q80 54 73 59L75 70 62 63H49Q36 63 36 49Z" fill="#55e4ad" />
      <g transform="rotate(-8 36 32)">
        <path d="M28 9H44A22 22 0 0 1 44 53H32L17 63 19 50A22 22 0 0 1 28 9Z" fill="#ffda57" />
        <path d="M26 25V30M46 25V30M31 36Q36 42 41 36" stroke-width="4" />
      </g>
    </g>
  </svg>
</template>
