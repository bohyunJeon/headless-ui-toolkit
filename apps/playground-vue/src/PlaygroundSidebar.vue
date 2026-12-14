<script setup lang="ts">
import {
  createNavigation,
  createNavigationRouterAdapter,
  type NavigationController,
} from "@headless-ui-toolkit/navigation";
import type { Router } from "@headless-ui-toolkit/router";
import { onMounted, onUnmounted, ref, watch } from "vue";
import NavTreeItem from "./NavTreeItem.vue";
import { PLAYGROUND_NAV_ITEMS } from "./playground-nav-items.js";

const props = defineProps<{
  router: Router;
  pathOnly: string;
}>();

const nav = ref<NavigationController | null>(null);
const tick = ref(0);

onMounted(() => {
  const n = createNavigation({
    items: PLAYGROUND_NAV_ITEMS,
    router: {
      ...createNavigationRouterAdapter(props.router),
      pathMatchDefaults: { ignoreQuery: true },
    },
    a11yMode: "tree",
    id: "pg-vue-shell-nav",
    ariaLabel: "플레이그라운드",
    defaultExpandedIds: ["pg-nav-group"],
    collapsible: true,
    multiple: true,
  });
  nav.value = n;
  n.subscribe(() => tick.value++);
  n.syncWithRoute();
});

watch(
  () => props.pathOnly,
  () => {
    nav.value?.syncWithRoute();
  },
);

onUnmounted(() => {
  nav.value?.destroy();
  nav.value = null;
});
</script>

<template>
  <aside
    v-if="nav"
    style="
      width: 240px;
      flex-shrink: 0;
      border-right: 1px solid #e0e0e0;
      padding: 1rem 0.75rem;
      background: #f8f9fa;
    "
  >
    <p style="font-size: 0.75rem; color: #666; margin: 0 0 0.75rem 0.25rem">메뉴</p>
    <nav v-bind="nav.getRootProps()" style="outline: none" @keydown="nav.handleKeyDown($event)">
      <ul :key="tick" style="list-style: none; padding: 0; margin: 0">
        <li v-for="item in PLAYGROUND_NAV_ITEMS" :key="item.id" style="margin-bottom: 8px">
          <NavTreeItem :item="item" :nav="nav" />
        </li>
      </ul>
    </nav>
  </aside>
</template>
