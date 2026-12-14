<script setup lang="ts">
import type { NavigationController, NavigationItem } from "@headless-ui-toolkit/navigation";
import { computed } from "vue";
import NavTreeItem from "./NavTreeItem.vue";

const props = defineProps<{ item: NavigationItem; nav: NavigationController }>();

const kids = computed(() => props.item.children?.filter((c) => !c.hidden) ?? []);
</script>

<template>
  <template v-if="kids.length">
    <div v-bind="nav.getItemProps(item.id)" style="margin-bottom: 6px">
      <button
        type="button"
        v-bind="nav.getTriggerProps(item.id)"
        style="
          width: 100%;
          text-align: left;
          padding: 6px 8px;
          border: 1px solid #ddd;
          border-radius: 6px;
          background: #fafafa;
          cursor: pointer;
          font-size: 0.85rem;
        "
      >
        {{ item.label }}
      </button>
    </div>
    <div v-bind="nav.getContentProps(item.id)">
      <ul style="list-style: none; padding-left: 10px; margin: 0 0 8px 0">
        <li v-for="c in kids" :key="c.id" style="margin-bottom: 4px">
          <NavTreeItem :item="c" :nav="nav" />
        </li>
      </ul>
    </div>
  </template>
  <div v-else-if="item.path" v-bind="nav.getItemProps(item.id)">
    <a
      v-bind="nav.getLinkProps(item.id)"
      style="
        display: block;
        padding: 6px 8px;
        border-radius: 6px;
        text-decoration: none;
        color: #0b57d0;
        font-size: 0.85rem;
      "
      @click.prevent="nav.select(item.id)"
      >{{ item.label }}</a
    >
  </div>
</template>
