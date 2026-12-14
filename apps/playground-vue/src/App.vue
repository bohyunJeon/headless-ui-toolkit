<script setup lang="ts">
import {
  createAccordion,
  createCalendarMonthBehavior,
  createCombobox,
  createFileInput,
  createInlineDatePicker,
  formatLocalDateKey,
  createCommandPalette,
  createDialog,
  createDisclosure,
  createDropdownMenu,
  createNumberInput,
  createPopover,
  createRangeSlider,
  createSelect,
  createSwitch,
  createTabs,
  createToastRegion,
  createToolbar,
  createTooltip,
  createTreeView,
  setButtonState,
  type AccordionController,
  type CalendarMonthController,
  type ComboboxController,
  type DialogController,
  type DisclosureController,
  type DropdownMenuController,
  type FileEntry,
  type FileInputController,
  type InlineDatePickerController,
  type PopoverController,
  type PopoverPlacement,
  type SelectController,
  type SwitchController,
  type TabsController,
  type ToastRegionController,
  type ToolbarController,
  type TooltipController,
  type TreeViewController,
} from "@headless-ui-toolkit/behaviors";
import {
  buildMonthGrid,
  createFormFieldIds,
  setAriaDescribedBy,
  setFieldInvalid,
  type MonthGridCell,
} from "@headless-ui-toolkit/core";
import {
  clampPage,
  createTableModel,
  getPageSlice,
  getTotalPages,
  type ColumnDef,
} from "@headless-ui-toolkit/data";
import { buildNavigationBreadcrumb } from "@headless-ui-toolkit/navigation";
import { createHttpClient, parseJson } from "@headless-ui-toolkit/http";
import { createRouter, matchPattern, parseQuery, type Router } from "@headless-ui-toolkit/router";
import PlaygroundSidebar from "./PlaygroundSidebar.vue";
import { PLAYGROUND_NAV_ITEMS } from "./playground-nav-items.js";
import { isSameDay, startOfMonth } from "date-fns";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";

type DemoRow = { id: number; name: string; dept: string; score: number };

const TABLE_ROWS: DemoRow[] = [
  { id: 1, name: "김민수", dept: "FE", score: 88 },
  { id: 2, name: "이서연", dept: "BE", score: 92 },
  { id: 3, name: "박지훈", dept: "FE", score: 76 },
  { id: 4, name: "최유진", dept: "Design", score: 65 },
  { id: 5, name: "정우", dept: "BE", score: 81 },
  { id: 6, name: "한소희", dept: "FE", score: 94 },
  { id: 7, name: "오태양", dept: "QA", score: 70 },
  { id: 8, name: "나은", dept: "BE", score: 85 },
];

const TABLE_COLUMNS: ColumnDef<DemoRow>[] = [
  { id: "name", accessor: (r) => r.name },
  { id: "dept", accessor: (r) => r.dept },
  { id: "score", accessor: (r) => r.score },
];

const TABLE_PAGE_SIZE = 3;

function applyYearMonthPreserveDay(cursor: Date, year: number, month1to12: number): Date {
  const lastDay = new Date(year, month1to12, 0).getDate();
  const day = Math.min(cursor.getDate(), lastDay);
  return new Date(year, month1to12 - 1, day);
}

const DEMO_FIELD_IDS = createFormFieldIds("vue-pg-field");

const tableModel = createTableModel(TABLE_ROWS, TABLE_COLUMNS);
const tableTick = ref(0);
const tablePage = ref(0);

const tableSorted = computed(() => {
  tableTick.value;
  return tableModel.getSortedRows();
});

const tableTotalPages = computed(() => getTotalPages(tableSorted.value.length, TABLE_PAGE_SIZE));

const tableSafePage = computed(() => clampPage(tablePage.value, tableTotalPages.value));

const tablePageRows = computed(() =>
  getPageSlice(tableSorted.value, tableSafePage.value, TABLE_PAGE_SIZE),
);

const tableSort = computed(() => {
  tableTick.value;
  return tableModel.getSort();
});

function tableAriaSort(columnId: string): "ascending" | "descending" | "none" {
  const s = tableSort.value;
  if (s.columnId !== columnId) return "none";
  return s.direction === "asc" ? "ascending" : "descending";
}

function onTableSortHeader(columnId: string) {
  const cur = tableModel.getSort();
  if (cur.columnId !== columnId) {
    tableModel.setSort(columnId, "asc");
  } else if (cur.direction === "asc") {
    tableModel.setSort(columnId, "desc");
  } else {
    tableModel.setSort(null, null);
  }
  tablePage.value = 0;
  tableTick.value++;
}

const tabsRoot = ref<HTMLElement | null>(null);
const dialogTrigger = ref<HTMLElement | null>(null);
const dialogContent = ref<HTMLElement | null>(null);
const dialogValidationTrigger = ref<HTMLElement | null>(null);
const dialogValidationContent = ref<HTMLElement | null>(null);
const disclosureTrigger = ref<HTMLElement | null>(null);
const disclosureContent = ref<HTMLElement | null>(null);
const popoverTrigger = ref<HTMLElement | null>(null);
const popoverContent = ref<HTMLElement | null>(null);
const menuTrigger = ref<HTMLElement | null>(null);
const menuEl = ref<HTMLElement | null>(null);
const selectTrigger = ref<HTMLElement | null>(null);
const selectListbox = ref<HTMLElement | null>(null);
const comboInput = ref<HTMLInputElement | null>(null);
const comboListbox = ref<HTMLElement | null>(null);
const toastRegionEl = ref<HTMLElement | null>(null);
const toastAssertiveRegionEl = ref<HTMLElement | null>(null);
const accordionRootEl = ref<HTMLElement | null>(null);
const accordionMultiRootEl = ref<HTMLElement | null>(null);
const tooltipTr = ref<HTMLElement | null>(null);
const tooltipCt = ref<HTMLElement | null>(null);
const paletteDialogCt = ref<HTMLElement | null>(null);
const paletteIn = ref<HTMLInputElement | null>(null);
const paletteLb = ref<HTMLElement | null>(null);
const treeRootEl = ref<HTMLElement | null>(null);
const toolbarRootEl = ref<HTMLElement | null>(null);
const rangeIn = ref<HTMLInputElement | null>(null);
const numberIn = ref<HTMLInputElement | null>(null);
const fieldDemoInput = ref<HTMLInputElement | null>(null);
const switchRoot = ref<HTMLElement | null>(null);
const calGrid = ref<HTMLElement | null>(null);
const btnDemo = ref<HTMLElement | null>(null);

const tabLog = ref("");
const disclosureOpen = ref(false);
const popoverOpen = ref(false);
const popoverPlacement = ref<PopoverPlacement>("bottom");
const menuLog = ref("");
const selectLabel = ref("Apple");
const SELECT_OPTIONS = ["Apple", "Banana", "Cherry"] as const;
const comboQuery = ref("");
const comboFiltered = computed(() =>
  ["React", "Vue", "Angular"].filter((x) => x.toLowerCase().includes(comboQuery.value.toLowerCase())),
);
const PALETTE_ACTIONS = ["검색: 파일 열기", "명령: 저장", "명령: 설정으로 이동"] as const;
const paletteQuery = ref("");
const paletteLog = ref("");
const paletteFiltered = computed(() =>
  PALETTE_ACTIONS.filter((x) => x.toLowerCase().includes(paletteQuery.value.toLowerCase())),
);
const comboListOpen = ref(false);
const accordionMultiOpenDesc = ref("없음");
const rangeDataState = ref("in-range");
const numberDisplay = ref("10");
const treeExpanded = ref(false);
const fieldDemoError = ref(false);
const validationAgree = ref(false);
const validationAgreeError = ref(false);
const switchOn = ref(false);
const calCursor = ref(new Date());
const btnState = ref({ pressed: false, disabled: false, loading: false });

const fileDropzone = ref<HTMLElement | null>(null);
const fileTriggerEl = ref<HTMLElement | null>(null);
const fileInputFiles = ref<FileEntry[]>([]);
const fileInputDragging = ref(false);

const styleCompare = ref({ pressed: false, disabled: false, loading: false });
const styleRefA = ref<HTMLElement | null>(null);
const styleRefB = ref<HTMLElement | null>(null);
const styleRefC = ref<HTMLElement | null>(null);

const cells = computed(() => buildMonthGrid(startOfMonth(calCursor.value), { weekStartsOn: 0 }));

let tabsCtrl: TabsController | null = null;
let dialogCtrl: DialogController | null = null;
let dialogValidationCtrl: DialogController | null = null;
let datePickerDialogCtrl: DialogController | null = null;
let disclosureCtrl: DisclosureController | null = null;
let popoverCtrl: PopoverController | null = null;
let menuCtrl: DropdownMenuController | null = null;
let selectCtrl: SelectController | null = null;
let comboCtrl: ComboboxController | null = null;
let toastCtrl: ToastRegionController | null = null;
let toastAssertiveCtrl: ToastRegionController | null = null;
let accordionCtrl: AccordionController | null = null;
let accordionMultiCtrl: AccordionController | null = null;
let tooltipCtrl: TooltipController | null = null;
let paletteDialogCtrl: DialogController | null = null;
let paletteCmdCtrl: ComboboxController | null = null;
let treeCtrl: TreeViewController | null = null;
let toolbarCtrl: ToolbarController | null = null;
let rangeCtrl: ReturnType<typeof createRangeSlider> | null = null;
let numberCtrl: ReturnType<typeof createNumberInput> | null = null;
let switchCtrl: SwitchController | null = null;
const calCtrl = ref<CalendarMonthController | null>(null);

function toggleDialog() {
  dialogCtrl?.toggle();
}

function toggleValidationDialog() {
  dialogValidationCtrl?.toggle();
}

function forceCloseValidationDialog() {
  dialogValidationCtrl?.close({ force: true });
}

function onValidationDialogOpenChange(open: boolean) {
  if (open) {
    validationAgree.value = false;
    validationAgreeError.value = false;
  }
}

function cursorDay(cell: { date: Date }) {
  return isSameDay(cell.date, calCursor.value);
}

function applyButtonState() {
  const el = btnDemo.value;
  if (el) setButtonState(el, btnState.value);
}

function togglePressed() {
  btnState.value = { ...btnState.value, pressed: !btnState.value.pressed };
  applyButtonState();
}
function toggleDisabled() {
  btnState.value = { ...btnState.value, disabled: !btnState.value.disabled };
  applyButtonState();
}
function toggleLoading() {
  btnState.value = { ...btnState.value, loading: !btnState.value.loading };
  applyButtonState();
}

function openPaletteDialog() {
  paletteDialogCtrl?.open();
}

function closePaletteDialog() {
  paletteDialogCtrl?.close();
}

function pushDemoToast() {
  toastCtrl?.push({ message: "저장되었습니다.", durationMs: 3500 });
}

function pushDemoToastSticky() {
  toastCtrl?.push({ message: "닫기 전까지 유지", durationMs: 0 });
}

function pushDemoToastAssertive() {
  toastAssertiveCtrl?.push({ message: "중요 알림 (assertive)", durationMs: 4000 });
}

function setTooltipPlacement(p: PopoverPlacement) {
  tooltipCtrl?.setPlacement(p);
}

function onRangeDemoInput(e: Event) {
  const el = e.target as HTMLInputElement;
  rangeDataState.value = el.getAttribute("data-state") ?? "";
}

function onNumberDemoInput(e: Event) {
  numberDisplay.value = (e.target as HTMLInputElement).value;
}

function mountPaletteBlock() {
  paletteDialogCtrl?.destroy();
  paletteDialogCtrl = null;
  paletteCmdCtrl?.destroy();
  paletteCmdCtrl = null;
  const dlg = paletteDialogCt.value;
  const input = paletteIn.value;
  const list = paletteLb.value;
  if (dlg && input && list) {
    paletteDialogCtrl = createDialog({
      content: dlg,
      closeOnEscape: true,
      onOpenChange: (open) => {
        if (!open) paletteQuery.value = "";
      },
    });
    paletteCmdCtrl = createCommandPalette({
      input,
      listbox: list,
      initialOpen: true,
      onChange: (_i, opt) => {
        paletteLog.value = opt.textContent?.trim() ?? "";
        paletteQuery.value = "";
        paletteDialogCtrl?.close();
      },
      onEscape: () => {
        if (paletteQuery.value.length > 0) {
          paletteQuery.value = "";
          return true;
        }
        return false;
      },
    });
    paletteCmdCtrl.syncOptions();
  }
}

function mountNewPrimitives() {
  if (toastRegionEl.value) {
    toastCtrl = createToastRegion(toastRegionEl.value);
  }
  if (toastAssertiveRegionEl.value) {
    toastAssertiveCtrl = createToastRegion(toastAssertiveRegionEl.value, { politeness: "assertive" });
  }
  if (accordionRootEl.value) {
    accordionCtrl = createAccordion({ root: accordionRootEl.value, type: "single" });
  }
  if (accordionMultiRootEl.value) {
    accordionMultiCtrl = createAccordion({
      root: accordionMultiRootEl.value,
      type: "multiple",
      onOpenChange: (indices) => {
        const arr = [...indices].sort((a, b) => a - b);
        accordionMultiOpenDesc.value = arr.length ? arr.join(", ") : "없음";
      },
    });
  }
  const tt = tooltipTr.value;
  const tc = tooltipCt.value;
  if (tt && tc) {
    tooltipCtrl = createTooltip({ trigger: tt, content: tc, openDelayMs: 250, placement: "top" });
  }
  mountPaletteBlock();
  if (treeRootEl.value) {
    treeCtrl = createTreeView({
      root: treeRootEl.value,
      onToggleExpand: (_item, expanded) => {
        treeExpanded.value = expanded;
      },
    });
    treeCtrl.syncItems();
  }
  if (toolbarRootEl.value) {
    toolbarCtrl = createToolbar({ root: toolbarRootEl.value });
  }
  if (rangeIn.value) {
    rangeCtrl = createRangeSlider(rangeIn.value);
    const ds = rangeIn.value.getAttribute("data-state");
    if (ds) rangeDataState.value = ds;
  }
  if (numberIn.value) {
    numberCtrl = createNumberInput(numberIn.value);
  }
}

let fileInputCtrl: FileInputController | null = null;

function fileRemove(id: string) {
  fileInputCtrl?.removeFile(id);
}

function fileClear() {
  fileInputCtrl?.clearFiles();
}

let paletteHotkeyCleanup: (() => void) | null = null;

function pickCalendarCell(cell: MonthGridCell) {
  calCtrl.value?.setCursor(cell.date);
}

function stepCalendarMonth(delta: number) {
  calCtrl.value?.stepMonth(delta);
}

const calMonthLabel = computed(() =>
  startOfMonth(calCursor.value).toLocaleDateString("ko-KR", { year: "numeric", month: "long" }),
);

const datePickerField = ref<HTMLInputElement | null>(null);
const datePickerPanel = ref<HTMLElement | null>(null);
const inlinePickerGrid = ref<HTMLElement | null>(null);
const inlinePickerTime = ref<HTMLInputElement | null>(null);
const inlinePickerWithTime = ref(false);
const inlinePickerValue = ref<Date | null>(null);
const inlinePickerCursor = ref(new Date());

const inlinePickerCells = computed(() =>
  buildMonthGrid(startOfMonth(inlinePickerCursor.value), { weekStartsOn: 0 }),
);

const datePickerDisplay = computed(() => {
  if (!inlinePickerValue.value) return "";
  return inlinePickerWithTime.value
    ? inlinePickerValue.value.toLocaleString("ko-KR")
    : inlinePickerValue.value.toLocaleDateString("ko-KR");
});

let inlinePickerCtrl: InlineDatePickerController | null = null;

function mountInlineDatePicker() {
  inlinePickerCtrl?.destroy();
  inlinePickerCtrl = null;
  const root = datePickerPanel.value;
  const grid = inlinePickerGrid.value;
  if (!root || !grid) return;
  inlinePickerCtrl = createInlineDatePicker({
    root,
    gridRoot: grid,
    withTime: inlinePickerWithTime.value,
    initialValue: inlinePickerValue.value ?? undefined,
    onValueChange: (v) => {
      inlinePickerValue.value = v;
    },
    onCursorChange: (d) => {
      inlinePickerCursor.value = new Date(d);
    },
  });
  if (inlinePickerWithTime.value && inlinePickerTime.value) {
    inlinePickerCtrl.setTimeInput(inlinePickerTime.value);
  }
}

function onInlinePickerYearInput(e: Event) {
  const y = (e.target as HTMLInputElement).valueAsNumber;
  if (!Number.isFinite(y)) return;
  const c = inlinePickerCursor.value;
  inlinePickerCtrl?.setCursor(applyYearMonthPreserveDay(c, y, c.getMonth() + 1));
}

function onInlinePickerMonthInput(e: Event) {
  const m = (e.target as HTMLInputElement).valueAsNumber;
  if (!Number.isFinite(m) || m < 1 || m > 12) return;
  const c = inlinePickerCursor.value;
  inlinePickerCtrl?.setCursor(applyYearMonthPreserveDay(c, c.getFullYear(), m));
}

function closeDatePickerDialog() {
  datePickerDialogCtrl?.close();
}

watch(
  [datePickerPanel, inlinePickerGrid, inlinePickerWithTime],
  () => nextTick(() => mountInlineDatePicker()),
  { flush: "post" },
);

watch(inlinePickerTime, () => {
  nextTick(() => {
    if (inlinePickerCtrl) {
      inlinePickerCtrl.setTimeInput(inlinePickerTime.value);
    }
  });
});

watch(inlinePickerCells, () => nextTick(() => inlinePickerCtrl?.refreshPresentation()));
watch(inlinePickerValue, () => nextTick(() => inlinePickerCtrl?.refreshPresentation()));

const httpClient = createHttpClient({
  baseUrl: "https://jsonplaceholder.typicode.com",
  timeoutMs: 15000,
});

const routerPath = ref("");
const routerReady = ref(false);
let spaRouter: Router | null = null;
let routerUnsub: (() => void) | null = null;

const httpLoading = ref(false);
const httpJson = ref("");
const httpErr = ref("");

const routerPathOnly = computed(() => routerPath.value.split("?")[0] ?? "");
const routerMatchDemo = computed(() => matchPattern("/demo/:id", routerPathOnly.value));
const routerQueryParsed = computed(() => {
  const p = routerPath.value;
  const q = p.indexOf("?");
  return parseQuery(q >= 0 ? p.slice(q) : "");
});

const pgView = computed(() => {
  const p = (routerPathOnly.value.replace(/\/$/, "") || "/") as string;
  if (p === "/" || p === "/playground") return "home";
  if (p === "/playground/demos") return "demos";
  if (p === "/playground/router") return "router";
  if (p.startsWith("/playground/nav")) return "nav";
  return "home";
});

const pgNavActiveId = computed((): string | null => {
  const pathOnly = routerPathOnly.value;
  const walk = (nodes: typeof PLAYGROUND_NAV_ITEMS): string | null => {
    for (const n of nodes) {
      if (n.path) {
        const hit = n.exact
          ? pathOnly === n.path
          : pathOnly === n.path || pathOnly.startsWith(`${n.path}/`);
        if (hit) return n.id;
      }
      if (n.children?.length) {
        const inner = walk(n.children);
        if (inner) return inner;
      }
    }
    return null;
  };
  return walk(PLAYGROUND_NAV_ITEMS);
});

const pgNavCrumbs = computed(() =>
  buildNavigationBreadcrumb(PLAYGROUND_NAV_ITEMS, pgNavActiveId.value, { excludeDecorative: true }),
);

function routerPush(path: string) {
  spaRouter?.push(path);
}

function routerReplace(path: string) {
  spaRouter?.replace(path);
}

async function httpFetchDemo() {
  httpLoading.value = true;
  httpErr.value = "";
  httpJson.value = "";
  try {
    const res = await httpClient.get("/posts/1");
    const data = await parseJson<{ id: number; title: string; userId: number }>(res);
    httpJson.value = JSON.stringify(data, null, 2);
  } catch (e) {
    httpErr.value = e instanceof Error ? e.message : String(e);
  } finally {
    httpLoading.value = false;
  }
}

function applyStyleCompare() {
  nextTick(() => {
    const s = styleCompare.value;
    for (const r of [styleRefA, styleRefB, styleRefC]) {
      const el = r.value;
      if (el) setButtonState(el, s);
    }
  });
}

function toggleStylePressed() {
  styleCompare.value = { ...styleCompare.value, pressed: !styleCompare.value.pressed };
}
function toggleStyleDisabled() {
  styleCompare.value = { ...styleCompare.value, disabled: !styleCompare.value.disabled };
}
function toggleStyleLoading() {
  styleCompare.value = { ...styleCompare.value, loading: !styleCompare.value.loading };
}

watch(styleCompare, applyStyleCompare, { deep: true });

watch(fieldDemoError, () => {
  const el = fieldDemoInput.value;
  if (!el) return;
  setFieldInvalid(el, fieldDemoError.value);
  setAriaDescribedBy(
    el,
    fieldDemoError.value
      ? [DEMO_FIELD_IDS.descriptionId, DEMO_FIELD_IDS.errorId]
      : [DEMO_FIELD_IDS.descriptionId],
  );
});

watch(comboFiltered, () => {
  nextTick(() => comboCtrl?.syncOptions());
});

watch(paletteFiltered, () => {
  nextTick(() => paletteCmdCtrl?.syncOptions());
});

watch(treeExpanded, () => {
  nextTick(() => treeCtrl?.syncItems());
});

function mountPopover() {
  popoverCtrl?.destroy();
  popoverCtrl = null;
  const tr = popoverTrigger.value;
  const ct = popoverContent.value;
  if (tr && ct) {
    popoverCtrl = createPopover({
      trigger: tr,
      content: ct,
      placement: popoverPlacement.value,
      onOpenChange: (o) => {
        popoverOpen.value = o;
      },
    });
  }
}

watch(popoverPlacement, () => {
  void nextTick(() => mountPopover());
});

onMounted(async () => {
  await nextTick();
  if (tabsRoot.value) {
    tabsCtrl = createTabs({
      root: tabsRoot.value,
      orientation: "horizontal",
      onChange: (i) => {
        tabLog.value = `선택된 탭 인덱스: ${i}`;
      },
    });
  }
  if (dialogContent.value) {
    dialogCtrl = createDialog({
      content: dialogContent.value,
      trigger: dialogTrigger.value ?? undefined,
      closeOnEscape: true,
    });
  }
  if (dialogValidationContent.value) {
    dialogValidationCtrl = createDialog({
      content: dialogValidationContent.value,
      trigger: dialogValidationTrigger.value ?? undefined,
      closeOnEscape: true,
      validateFormsOnClose: true,
      onBeforeClose: () => {
        if (!validationAgree.value) {
          validationAgreeError.value = true;
          return false;
        }
        validationAgreeError.value = false;
        return true;
      },
      onOpenChange: onValidationDialogOpenChange,
    });
  }
  if (disclosureTrigger.value && disclosureContent.value) {
    disclosureCtrl = createDisclosure({
      trigger: disclosureTrigger.value,
      content: disclosureContent.value,
      onOpenChange: (open) => {
        disclosureOpen.value = open;
      },
    });
  }
  mountPopover();
  if (menuTrigger.value && menuEl.value) {
    menuCtrl = createDropdownMenu({
      trigger: menuTrigger.value,
      menu: menuEl.value,
      onSelect: (item) => {
        menuLog.value = item.textContent?.trim() ?? "";
      },
    });
  }
  if (selectTrigger.value && selectListbox.value) {
    selectCtrl = createSelect({
      trigger: selectTrigger.value,
      listbox: selectListbox.value,
      initialSelectedIndex: 0,
      onChange: (_i, opt) => {
        selectLabel.value = opt.textContent?.trim() ?? "";
      },
    });
  }
  if (comboInput.value && comboListbox.value) {
    comboCtrl = createCombobox({
      input: comboInput.value,
      listbox: comboListbox.value,
      onOpenChange: (open) => {
        comboListOpen.value = open;
      },
      onChange: (_i, opt) => {
        comboQuery.value = opt.textContent?.trim() ?? "";
      },
    });
    comboCtrl.syncOptions();
  }
  mountNewPrimitives();
  const paletteHotkey = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openPaletteDialog();
    }
  };
  window.addEventListener("keydown", paletteHotkey);
  paletteHotkeyCleanup = () => window.removeEventListener("keydown", paletteHotkey);
  {
    const el = fieldDemoInput.value;
    if (el) {
      setFieldInvalid(el, fieldDemoError.value);
      setAriaDescribedBy(
        el,
        fieldDemoError.value
          ? [DEMO_FIELD_IDS.descriptionId, DEMO_FIELD_IDS.errorId]
          : [DEMO_FIELD_IDS.descriptionId],
      );
    }
  }
  if (switchRoot.value) {
    switchCtrl = createSwitch(switchRoot.value, {
      checked: switchOn.value,
      onChange: (v) => {
        switchOn.value = v;
      },
    });
  }
  if (calGrid.value) {
    calCtrl.value = createCalendarMonthBehavior({
      root: calGrid.value,
      initialDate: new Date(),
      onCursorChange: (d) => {
        calCursor.value = new Date(d);
      },
    });
  }
  await nextTick();
  if (datePickerField.value && datePickerPanel.value) {
    datePickerDialogCtrl = createDialog({
      content: datePickerPanel.value,
      trigger: datePickerField.value,
      closeOnEscape: true,
      onOpenChange: (open) => {
        if (open) nextTick(() => inlinePickerCtrl?.refreshPresentation());
      },
    });
  }
  if (fileDropzone.value) {
    fileInputCtrl = createFileInput({
      dropzone: fileDropzone.value,
      trigger: fileTriggerEl.value ?? undefined,
      multiple: true,
      accept: "image/*,.pdf",
      maxFileSize: 5 * 1024 * 1024,
      maxFiles: 5,
      preview: true,
      onFilesChange: (f) => { fileInputFiles.value = [...f]; },
      onDragStateChange: (d) => { fileInputDragging.value = d; },
      onValidationError: (errors) => {
        const msgs = errors.map((e) => `${e.file.name}: ${e.reason}`);
        alert(`파일 검증 실패:\n${msgs.join("\n")}`);
      },
    });
  }
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
  spaRouter = createRouter(base ? { basePath: base } : undefined);
  routerPath.value = spaRouter.getPath();
  routerUnsub = spaRouter.subscribe(() => {
    routerPath.value = spaRouter!.getPath();
  });
  routerReady.value = true;
  applyButtonState();
  applyStyleCompare();
});

onBeforeUnmount(() => {
  fileInputCtrl?.destroy();
  fileInputCtrl = null;
  paletteHotkeyCleanup?.();
  paletteHotkeyCleanup = null;
  routerUnsub?.();
  routerUnsub = null;
  spaRouter = null;
  toastCtrl?.destroy();
  toastCtrl = null;
  toastAssertiveCtrl?.destroy();
  toastAssertiveCtrl = null;
  accordionCtrl?.destroy();
  accordionCtrl = null;
  accordionMultiCtrl?.destroy();
  accordionMultiCtrl = null;
  tooltipCtrl?.destroy();
  tooltipCtrl = null;
  paletteCmdCtrl?.destroy();
  paletteCmdCtrl = null;
  paletteDialogCtrl?.destroy();
  paletteDialogCtrl = null;
  treeCtrl?.destroy();
  treeCtrl = null;
  toolbarCtrl?.destroy();
  toolbarCtrl = null;
  rangeCtrl?.destroy();
  rangeCtrl = null;
  numberCtrl?.destroy();
  numberCtrl = null;
  tabsCtrl?.destroy();
  tabsCtrl = null;
  dialogCtrl?.destroy();
  dialogCtrl = null;
  dialogValidationCtrl?.destroy();
  dialogValidationCtrl = null;
  disclosureCtrl?.destroy();
  disclosureCtrl = null;
  popoverCtrl?.destroy();
  popoverCtrl = null;
  menuCtrl?.destroy();
  menuCtrl = null;
  selectCtrl?.destroy();
  selectCtrl = null;
  comboCtrl?.destroy();
  comboCtrl = null;
  switchCtrl?.destroy();
  switchCtrl = null;
  calCtrl.value?.destroy();
  calCtrl.value = null;
  inlinePickerCtrl?.destroy();
  inlinePickerCtrl = null;
  datePickerDialogCtrl?.destroy();
  datePickerDialogCtrl = null;
});
</script>

<template>
  <div style="display: flex; min-height: 100vh; font-family: system-ui, sans-serif">
    <PlaygroundSidebar
      v-if="routerReady && spaRouter"
      :router="spaRouter"
      :path-only="routerPathOnly"
    />
    <main style="flex: 1; padding: 1.5rem; max-width: 720px">
      <div v-show="pgView === 'home'">
        <h1 :style="{ fontSize: '1.25rem', marginBottom: '1rem' }">headless-ui-toolkit playground (Vue)</h1>
        <p :style="{ color: '#444', marginBottom: '1rem', lineHeight: 1.6 }">
          왼쪽 트리는 <code>@headless-ui-toolkit/navigation</code> + <code>createRouter</code> 연결 예입니다.
        </p>
        <p :style="{ fontSize: '0.9rem', color: '#555' }">
          <strong>컴포넌트 데모</strong>에서 behaviors 예제를 확인하세요.
        </p>
      </div>

      <div v-show="pgView === 'router'" :style="{ fontFamily: 'system-ui, sans-serif' }">
        <h1 :style="{ fontSize: '1.25rem', marginBottom: '1rem' }">Router (createRouter)</h1>
        <p :style="{ fontSize: '0.85rem', color: '#555', marginBottom: '0.75rem' }">
          <code>push</code> / <code>replace</code> · <code>matchPattern("/demo/:id", …)</code> ·
          <code>parseQuery</code>.
        </p>
        <p :style="{ fontSize: '0.8rem', fontFamily: 'ui-monospace, monospace', wordBreak: 'break-all' }">
          현재 경로: <code>{{ routerPath }}</code>
        </p>
        <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.35rem' }">
          <code>/demo/:id</code> 매칭:
          <code>{{ routerMatchDemo ? JSON.stringify(routerMatchDemo.params) : "null" }}</code>
        </p>
        <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.75rem' }">
          쿼리: <code>{{ JSON.stringify(routerQueryParsed) }}</code>
        </p>
        <div :style="{ display: 'flex', flexWrap: 'wrap', gap: '8px' }">
          <button type="button" @click="routerPush('/demo')">push /demo</button>
          <button type="button" @click="routerPush('/demo/42')">push /demo/42</button>
          <button type="button" @click="routerReplace('/demo?q=hello')">replace ?q=hello</button>
        </div>
      </div>

      <div v-show="pgView === 'nav'" :style="{ fontFamily: 'system-ui, sans-serif' }">
        <h1 :style="{ fontSize: '1.25rem', marginBottom: '1rem' }">Navigation</h1>
        <p :style="{ fontSize: '0.85rem', color: '#555', marginBottom: '0.75rem' }">
          현재 <code>pathname</code>: <code>{{ routerPathOnly }}</code>
        </p>
        <nav aria-label="breadcrumb" :style="{ fontSize: '0.85rem', marginBottom: '1rem' }">
          <ol
            v-if="pgNavCrumbs.length"
            :style="{ display: 'flex', flexWrap: 'wrap', gap: '8px', listStyle: 'none', padding: 0, margin: 0 }"
          >
            <li
              v-for="(c, i) in pgNavCrumbs"
              :key="c.id"
              :style="{ display: 'flex', alignItems: 'center', gap: '8px' }"
            >
              <span v-if="i > 0" aria-hidden="true">/</span>
              <a
                v-if="c.path"
                :href="c.path"
                @click.prevent="routerPush(c.path!)"
                >{{ c.label }}</a
              >
              <span v-else>{{ c.label }}</span>
            </li>
          </ol>
          <span v-else :style="{ color: '#888' }">(브레드크럼 없음)</span>
        </nav>
        <p v-if="routerPathOnly === '/playground/nav/items'">
          사이드바 <strong>항목 예시</strong>와 같은 URL입니다.
        </p>
        <p v-else-if="routerPathOnly === '/playground/nav/about'">
          <code>@headless-ui-toolkit/navigation</code>은 헤드리스 상태·ARIA props만 제공합니다.
        </p>
        <p v-else>Navigation 데모 — 하위 메뉴로 이동해 보세요.</p>
      </div>

      <div
        v-show="pgView === 'demos'"
        :style="{
          fontFamily: 'system-ui, sans-serif',
          padding: '0',
          maxWidth: '560px',
        }"
      >
        <h1 :style="{ fontSize: '1.25rem', marginBottom: '1rem' }">컴포넌트 데모</h1>
        <p :style="{ color: '#444', marginBottom: '1.5rem' }">
          <code>@headless-ui-toolkit/behaviors</code> (Tabs, Dialog, Disclosure, Switch, Calendar …),
          <code>@headless-ui-toolkit/http</code> + <code>buildMonthGrid</code> (<code>@headless-ui-toolkit/core</code>). Router·Navigation
          전용 화면은 왼쪽 메뉴에서 이동하세요.
        </p>
    <p
      :style="{
        fontSize: '0.85rem',
        color: '#444',
        lineHeight: 1.5,
        marginBottom: '1.5rem',
        marginTop: '-0.75rem',
      }"
    >
      각 <code>&lt;section&gt;</code>은 <strong>서로 독립</strong>된 예제입니다. 한 묶음으로 한꺼번에 테스트할 필요는 없습니다.
    </p>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Tabs</h2>
      <div ref="tabsRoot">
        <div role="tablist" aria-orientation="horizontal">
          <button type="button" role="tab" id="vue-demo-tab-0">첫째</button>
          <button type="button" role="tab" id="vue-demo-tab-1">둘째</button>
          <button type="button" role="tab" id="vue-demo-tab-2">셋째</button>
        </div>
        <div role="tabpanel" aria-labelledby="vue-demo-tab-0">패널 A — 내용</div>
        <div role="tabpanel" aria-labelledby="vue-demo-tab-1">패널 B — 내용</div>
        <div role="tabpanel" aria-labelledby="vue-demo-tab-2">패널 C — 내용</div>
      </div>
      <p :style="{ fontSize: '0.875rem', marginTop: '0.5rem' }">{{ tabLog }}</p>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Dialog</h2>
      <button ref="dialogTrigger" type="button">다이얼로그 열기</button>
      <div
        ref="dialogContent"
        data-state="closed"
        :style="{
          width: 'min(420px, 92vw)',
          padding: '1rem',
          border: '1px solid #ccc',
          background: '#fff',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }"
      >
        <p>뒤는 기본 딤, 포커스는 패널 안에만. Tab / Shift+Tab, 백드롭 클릭, Escape로 닫기.</p>
        <button type="button">안쪽 버튼</button>
        <button type="button" @click="toggleDialog">닫기</button>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Dialog (닫기 검증)</h2>
      <p
        :style="{
          fontSize: '0.85rem',
          color: '#444',
          lineHeight: 1.5,
          marginBottom: '0.75rem',
        }"
      >
        <code>validateFormsOnClose</code>: <code>&lt;form&gt;</code> 또는 폼 밖 컨트롤에 HTML5 제약 검사.
        <code>onBeforeClose</code>: 그다음 체크박스(앱 조건). <code>close(&#123; force: true &#125;)</code>는 검증 생략.
      </p>
      <button ref="dialogValidationTrigger" type="button">검증 다이얼로그 열기</button>
      <div
        ref="dialogValidationContent"
        data-state="closed"
        role="dialog"
        aria-labelledby="vue-validation-dialog-title"
        :style="{
          width: 'min(420px, 92vw)',
          padding: '1rem',
          border: '1px solid #ccc',
          background: '#fff',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }"
      >
        <h3 id="vue-validation-dialog-title" :style="{ fontSize: '1rem', margin: '0 0 0.75rem' }">
          폼마다 다른 규칙 (HTML + 앱 훅)
        </h3>
        <form :style="{ marginBottom: '1rem' }">
          <p :style="{ fontSize: '0.8rem', color: '#666', margin: '0 0 0.35rem' }">폼 A — 이름</p>
          <label :style="{ display: 'block', marginBottom: '0.35rem' }">
            이름 (필수)
            <input
              name="profileName"
              required
              autocomplete="name"
              :style="{ width: '100%', maxWidth: '280px' }"
            />
          </label>
        </form>
        <form :style="{ marginBottom: '1rem' }">
          <p :style="{ fontSize: '0.8rem', color: '#666', margin: '0 0 0.35rem' }">폼 B — 연락처</p>
          <label :style="{ display: 'block', marginBottom: '0.35rem' }">
            이메일
            <input
              name="contactEmail"
              type="email"
              required
              placeholder="you@example.com"
              :style="{ width: '100%', maxWidth: '280px' }"
            />
          </label>
        </form>
        <div :style="{ marginBottom: '0.75rem' }">
          <label
            :style="{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.5rem',
              cursor: 'pointer',
            }"
          >
            <input v-model="validationAgree" type="checkbox" @change="validationAgreeError = false" />
            <span :style="{ fontSize: '0.875rem' }">
              위 내용을 확인했습니다 (<code>onBeforeClose</code>)
            </span>
          </label>
          <p
            v-if="validationAgreeError"
            role="alert"
            :style="{ color: '#c5221f', fontSize: '0.8rem', margin: '0.35rem 0 0 1.5rem' }"
          >
            확인란을 선택한 뒤 닫을 수 있습니다.
          </p>
        </div>
        <div :style="{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }">
          <button type="button" @click="toggleValidationDialog">닫기 시도</button>
          <button type="button" title="검증 생략" @click="forceCloseValidationDialog">강제 닫기 (force)</button>
        </div>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Disclosure (createDisclosure)</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createDisclosure</code> — 트리거·패널을 연결한다. Vue에서는 <code>onMounted</code>에서 붙인다.
      </p>
      <button ref="disclosureTrigger" type="button">세부 정보</button>
      <div
        ref="disclosureContent"
        :style="{
          marginTop: '0.5rem',
          padding: '0.75rem',
          border: '1px solid #ddd',
          borderRadius: '4px',
          fontSize: '0.875rem',
        }"
      >
        <p :style="{ margin: 0 }">디스클로저 패널 본문입니다.</p>
      </div>
      <p :style="{ fontSize: '0.875rem', marginTop: '0.5rem' }" aria-live="polite">
        패널: {{ disclosureOpen ? "열림" : "닫힘" }}
      </p>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Popover</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createPopover</code> — <code>placement</code>→<code>data-placement</code>, 배치는
        <code>demos.css</code>. Escape·바깥 클릭, 선택적 <code>trapFocus</code>.
      </p>
      <div class="pg-popover-canvas">
        <div class="pg-popover-toolbar">
          <label>
            배치
            <select v-model="popoverPlacement">
              <option value="top">top</option>
              <option value="bottom">bottom</option>
              <option value="left">left</option>
              <option value="right">right</option>
            </select>
          </label>
        </div>
        <div class="pg-popover-anchor">
          <button ref="popoverTrigger" type="button">팝오버 {{ popoverOpen ? "닫기" : "열기" }}</button>
          <div ref="popoverContent" class="pg-popover-panel">
            <p :style="{ margin: 0 }">플로팅 패널 본문입니다.</p>
          </div>
        </div>
        <p class="pg-popover-status" aria-live="polite">상태: {{ popoverOpen ? "열림" : "닫힘" }}</p>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Dropdown menu</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createDropdownMenu</code> — <code>role="menu"</code> / <code>menuitem</code>.
      </p>
      <button ref="menuTrigger" type="button">작업</button>
      <div
        ref="menuEl"
        :style="{
          marginTop: '0.35rem',
          padding: '0.35rem 0',
          border: '1px solid #ddd',
          borderRadius: '4px',
          minWidth: '160px',
          fontSize: '0.875rem',
          background: '#fff',
        }"
      >
        <div role="menuitem" tabindex="-1" :style="{ padding: '0.35rem 0.75rem', cursor: 'pointer' }">복사</div>
        <div role="menuitem" tabindex="-1" :style="{ padding: '0.35rem 0.75rem', cursor: 'pointer' }">붙여넣기</div>
        <div role="menuitem" tabindex="-1" :style="{ padding: '0.35rem 0.75rem', cursor: 'pointer' }">삭제</div>
      </div>
      <p :style="{ fontSize: '0.875rem', marginTop: '0.5rem' }" aria-live="polite">마지막 선택: {{ menuLog || "—" }}</p>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Select</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createSelect</code> — 버튼 + <code>listbox</code>.
      </p>
      <button ref="selectTrigger" type="button" :style="{ cursor: 'pointer' }">{{ selectLabel }}</button>
      <ul
        ref="selectListbox"
        role="listbox"
        :style="{
          margin: '0.35rem 0 0',
          padding: 0,
          listStyle: 'none',
          border: '1px solid #ddd',
          borderRadius: '4px',
          maxWidth: '220px',
          fontSize: '0.875rem',
          background: '#fff',
        }"
      >
        <li
          v-for="label in SELECT_OPTIONS"
          :key="label"
          role="option"
          :style="{ padding: '0.35rem 0.75rem', cursor: 'pointer' }"
        >
          {{ label }}
        </li>
      </ul>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Combobox</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createCombobox</code> — ↑↓·Enter/Tab 확정, 후보 1개일 때 닫힌 목록에서도 Enter. 옵션 변경 시 <code>syncOptions()</code>.
      </p>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }" aria-live="polite">
        목록 열림: <strong>{{ comboListOpen ? "예" : "아니오" }}</strong>
        <span :style="{ color: '#666', marginLeft: '0.5rem' }">(후보 2개 이상이면 닫힌 채 Enter는 확정 안 함)</span>
      </p>
      <input
        ref="comboInput"
        v-model="comboQuery"
        type="text"
        aria-label="프레임워크 검색"
        :style="{ width: '100%', maxWidth: '280px', marginBottom: '0.35rem' }"
      />
      <ul
        ref="comboListbox"
        role="listbox"
        :style="{
          margin: 0,
          padding: 0,
          listStyle: 'none',
          border: '1px solid #ddd',
          borderRadius: '4px',
          maxWidth: '280px',
          fontSize: '0.875rem',
          background: '#fff',
        }"
      >
        <li
          v-for="label in comboFiltered"
          :key="label"
          role="option"
          :style="{ padding: '0.35rem 0.75rem', cursor: 'pointer' }"
        >
          {{ label }}
        </li>
      </ul>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Toast</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createToastRegion</code> — polite 영역과 assertive(<code>role=&quot;alert&quot;</code>) 영역을 구분했습니다.
      </p>
      <div
        ref="toastRegionEl"
        :style="{ minHeight: '48px', border: '1px dashed #ccc', padding: '0.5rem', marginBottom: '0.5rem' }"
      />
      <div :style="{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }">
        <button type="button" @click="pushDemoToast">토스트 (3.5초)</button>
        <button type="button" @click="pushDemoToastSticky">유지 (자동 제거 없음)</button>
      </div>
      <p :style="{ fontSize: '0.75rem', color: '#666', marginBottom: '0.35rem' }">Assertive 라이브 영역</p>
      <div
        ref="toastAssertiveRegionEl"
        :style="{
          minHeight: '40px',
          border: '1px dashed #c5221f',
          padding: '0.5rem',
          marginBottom: '0.5rem',
          background: '#fff8f7',
        }"
      />
      <button type="button" @click="pushDemoToastAssertive">Assertive 토스트</button>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Accordion</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createAccordion</code> — <code>single</code>과 <code>multiple</code>을 각각 별도 루트로 연결했습니다.
      </p>
      <h3 :style="{ fontSize: '0.9rem', margin: '0 0 0.35rem' }">single</h3>
      <div ref="accordionRootEl" :style="{ marginBottom: '1rem' }">
        <div data-accordion-item :style="{ borderBottom: '1px solid #eee' }">
          <button type="button" data-accordion-trigger :style="{ width: '100%', textAlign: 'left', padding: '0.5rem' }">
            섹션 A
          </button>
          <div data-accordion-panel :style="{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }">패널 A</div>
        </div>
        <div data-accordion-item>
          <button type="button" data-accordion-trigger :style="{ width: '100%', textAlign: 'left', padding: '0.5rem' }">
            섹션 B
          </button>
          <div data-accordion-panel :style="{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }">패널 B</div>
        </div>
      </div>
      <h3 :style="{ fontSize: '0.9rem', margin: '0 0 0.35rem' }">multiple</h3>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }" aria-live="polite">
        열린 섹션 인덱스: <code>{{ accordionMultiOpenDesc }}</code>
      </p>
      <div ref="accordionMultiRootEl">
        <div data-accordion-item :style="{ borderBottom: '1px solid #eee' }">
          <button type="button" data-accordion-trigger :style="{ width: '100%', textAlign: 'left', padding: '0.5rem' }">
            다중 A
          </button>
          <div data-accordion-panel :style="{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }">동시에 여러 패널 열기</div>
        </div>
        <div data-accordion-item>
          <button type="button" data-accordion-trigger :style="{ width: '100%', textAlign: 'left', padding: '0.5rem' }">
            다중 B
          </button>
          <div data-accordion-panel :style="{ padding: '0.5rem 0.75rem', fontSize: '0.875rem' }">패널 B</div>
        </div>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Tooltip</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createTooltip</code> — 버튼으로 <code>data-placement</code>만 바꿔 봅니다.
      </p>
      <div :style="{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.5rem' }">
        <button type="button" @click="setTooltipPlacement('top')">placement: top</button>
        <button type="button" @click="setTooltipPlacement('bottom')">placement: bottom</button>
      </div>
      <div class="pg-tooltip-demo__anchor">
        <button ref="tooltipTr" type="button">툴팁 트리거</button>
        <div ref="tooltipCt" class="pg-tooltip-demo__panel">설명</div>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Command palette</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createDialog</code> + <code>createCommandPalette</code>. <kbd>Cmd/Ctrl+K</kbd> 또는 버튼으로 열기. 입력이 있을 때 <kbd>Esc</kbd>는 입력만 비웁니다.
      </p>
      <p :style="{ fontSize: '0.875rem', marginBottom: '0.35rem' }" aria-live="polite">팔레트: {{ paletteLog || "—" }}</p>
      <button type="button" :style="{ marginBottom: '0.35rem' }" @click="openPaletteDialog">명령 팔레트 열기</button>
      <div
        ref="paletteDialogCt"
        role="dialog"
        aria-modal="true"
        aria-label="명령 팔레트"
        data-state="closed"
        :style="{
          width: 'min(420px, 92vw)',
          padding: '0.75rem',
          borderRadius: '8px',
          border: '1px solid #ccc',
          background: '#fff',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          left: '50%',
          top: '12%',
          transform: 'translateX(-50%)',
        }"
      >
        <input
          ref="paletteIn"
          v-model="paletteQuery"
          type="search"
          placeholder="명령 검색…"
          aria-label="명령 검색"
          :style="{ width: '100%', marginBottom: '0.35rem' }"
        />
        <ul
          ref="paletteLb"
          role="listbox"
          :style="{
            margin: 0,
            padding: 0,
            listStyle: 'none',
            maxHeight: '220px',
            overflow: 'auto',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '0.875rem',
          }"
        >
          <li
            v-for="label in paletteFiltered"
            :key="label"
            role="option"
            :style="{ padding: '0.35rem 0.75rem', cursor: 'pointer' }"
          >
            {{ label }}
          </li>
        </ul>
        <button type="button" :style="{ marginTop: '0.5rem' }" @click="closePaletteDialog">닫기</button>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">TreeView</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createTreeView</code> — 세로 roving, <code>aria-expanded</code>가 있는 항목에서 ←/→.
      </p>
      <div
        ref="treeRootEl"
        role="tree"
        :style="{ border: '1px solid #ddd', borderRadius: '4px', padding: '0.35rem', maxWidth: '280px' }"
      >
        <div role="treeitem" tabindex="0" :aria-expanded="treeExpanded" :style="{ padding: '0.25rem 0.5rem' }">프로젝트</div>
        <div v-if="treeExpanded" role="group" :style="{ paddingLeft: '1rem' }">
          <div role="treeitem" tabindex="-1" :style="{ padding: '0.25rem 0.5rem' }">src</div>
          <div role="treeitem" tabindex="-1" :style="{ padding: '0.25rem 0.5rem' }">README.md</div>
        </div>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Toolbar (ARIA)</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createToolbar</code> — Tab 한 번 + <kbd>←</kbd><kbd>→</kbd> 또는 클릭으로 이동. 가운데 <code>disabled</code>는 roving에서 제외됩니다.
      </p>
      <div
        ref="toolbarRootEl"
        aria-label="텍스트 서식"
        :style="{
          display: 'inline-flex',
          flexWrap: 'nowrap',
          gap: '2px',
          padding: '4px 6px',
          borderRadius: '6px',
          border: '1px solid #dadce0',
          background: '#f8f9fa',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.7)',
        }"
      >
        <button type="button" aria-label="굵게" :style="{ padding: '0.35rem 0.6rem', fontSize: '0.875rem' }">
          <strong>B</strong>
        </button>
        <button
          type="button"
          disabled
          aria-label="사용 안 함(데모)"
          :style="{ padding: '0.35rem 0.6rem', fontSize: '0.875rem', opacity: 0.45 }"
        >
          —
        </button>
        <button type="button" aria-label="기울임" :style="{ padding: '0.35rem 0.6rem', fontSize: '0.875rem', fontStyle: 'italic' }">
          I
        </button>
        <button type="button" aria-label="밑줄" :style="{ padding: '0.35rem 0.6rem', fontSize: '0.875rem', textDecoration: 'underline' }">
          U
        </button>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Slider (range)</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createRangeSlider</code> — 입력에 <code>data-state</code>(at-min / in-range / at-max)가 붙습니다.
      </p>
      <p :style="{ fontSize: '0.8rem', marginBottom: '0.35rem' }" aria-live="polite">
        <code>data-state</code>: <strong>{{ rangeDataState }}</strong>
      </p>
      <input
        ref="rangeIn"
        type="range"
        min="0"
        max="100"
        value="40"
        aria-label="볼륨"
        :style="{ display: 'block' }"
        @input="onRangeDemoInput"
      />
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">NumberInput</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createNumberInput</code> — ↑↓ 스텝, PgUp/PgDn×10, Home/End=min/max.
      </p>
      <p :style="{ fontSize: '0.8rem', marginBottom: '0.35rem' }" aria-live="polite">
        현재 값: <strong>{{ numberDisplay }}</strong>
      </p>
      <input
        ref="numberIn"
        type="number"
        min="0"
        max="100"
        step="1"
        value="10"
        aria-label="수량"
        :style="{ display: 'block' }"
        @input="onNumberDemoInput"
      />
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Form primitives (core)</h2>
      <p :style="{ fontSize: '0.85rem', color: '#444', lineHeight: 1.5, marginBottom: '0.75rem' }">
        <code>createFormFieldIds</code>, <code>setAriaDescribedBy</code>, <code>setFieldInvalid</code>.
      </p>
      <label
        :id="DEMO_FIELD_IDS.labelId"
        :for="DEMO_FIELD_IDS.controlId"
        :style="{ display: 'block', marginBottom: '0.35rem' }"
      >
        닉네임
      </label>
      <input
        ref="fieldDemoInput"
        :id="DEMO_FIELD_IDS.controlId"
        type="text"
        autocomplete="nickname"
        :style="{ width: '100%', maxWidth: '280px' }"
      />
      <p :id="DEMO_FIELD_IDS.descriptionId" :style="{ fontSize: '0.8rem', color: '#666', margin: '0.35rem 0 0' }">
        공개 프로필에 표시됩니다.
      </p>
      <p
        :id="DEMO_FIELD_IDS.errorId"
        role="alert"
        :style="{
          display: fieldDemoError ? 'block' : 'none',
          color: '#c5221f',
          fontSize: '0.8rem',
          margin: '0.35rem 0 0',
        }"
      >
        한 글자 이상 입력하세요.
      </p>
      <button type="button" :style="{ marginTop: '0.5rem' }" @click="fieldDemoError = !fieldDemoError">
        오류 토글 (데모)
      </button>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Switch</h2>
      <div
        :style="{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }"
      >
        <button ref="switchRoot" type="button">알림</button>
        <span
          aria-live="polite"
          :style="{ fontSize: '0.875rem', fontFamily: 'ui-monospace, monospace' }"
        >
          상태: <strong>{{ switchOn ? "On" : "Off" }}</strong>
          <span :style="{ color: '#666', marginLeft: '0.5rem' }"> (aria-checked={{ switchOn }}) </span>
        </span>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Calendar</h2>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }">
        <strong>옵션1</strong> (현재 예제): 이전/다음 달 버튼만으로 월 이동.{" "}
        <code>createCalendarMonthBehavior</code> + <code>buildMonthGrid</code>. 날짜 셀 클릭 또는 그리드 포커스 후 키보드. 커서:
        <code>{{ calCursor.toLocaleDateString() }}</code>
      </p>
      <div :style="{ maxWidth: '320px' }">
        <div
          :style="{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            marginBottom: '8px',
            fontSize: '0.9rem',
            fontWeight: 600,
          }"
        >
          <button type="button" aria-label="이전 달" @click="stepCalendarMonth(-1)">‹</button>
          <span aria-live="polite">{{ calMonthLabel }}</span>
          <button type="button" aria-label="다음 달" @click="stepCalendarMonth(1)">›</button>
        </div>
        <div
          ref="calGrid"
          role="grid"
          tabindex="0"
          aria-label="달력"
          :style="{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(2rem, 1fr))',
            gap: '4px',
            padding: '8px',
            outline: '1px dashed #ccc',
          }"
        >
        <div
          v-for="(cell, i) in cells"
          :key="i"
          role="gridcell"
          tabindex="-1"
          @click="pickCalendarCell(cell)"
          @keydown.enter.prevent="pickCalendarCell(cell)"
          @keydown.space.prevent="pickCalendarCell(cell)"
          :style="{
            textAlign: 'center',
            fontSize: '0.8rem',
            opacity: cell.inCurrentMonth ? 1 : 0.35,
            fontWeight: cursorDay(cell) ? 700 : 400,
            background: cursorDay(cell) ? '#eee' : 'transparent',
            cursor: 'pointer',
            userSelect: 'none',
          }"
        >
          {{ cell.date.getDate() }}
        </div>
        </div>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Datepicker (dialog)</h2>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }">
        일반 <strong>Calendar</strong>와 구분: 필드 클릭 시 <code>createDialog</code> 패널이 열리고, 안에서{" "}
        <code>createInlineDatePicker</code>.{" "}
        <strong>옵션2</strong> (현재 예제): 연·월은 소비자 UI로 자유롭게 — 여기서는 <code>setCursor</code>에 연결한 number 입력.
      </p>
      <label :style="{ display: 'block', marginBottom: '0.75rem', fontSize: '0.875rem' }">
        예약일
        <input
          ref="datePickerField"
          type="text"
          readonly
          :value="datePickerDisplay"
          placeholder="날짜를 선택하세요"
          aria-haspopup="dialog"
          aria-labelledby="vue-datepicker-dialog-title"
          :style="{
            display: 'block',
            marginTop: '6px',
            width: '100%',
            maxWidth: '280px',
            padding: '0.4rem 0.5rem',
            cursor: 'pointer',
            background: '#fafafa',
          }"
          @keydown.enter.prevent
          @keydown.space.prevent
        />
      </label>
      <div
        ref="datePickerPanel"
        data-state="closed"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vue-datepicker-dialog-title"
        :style="{
          width: 'min(380px, 92vw)',
          padding: '1rem',
          border: '1px solid #ccc',
          background: '#fff',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          maxWidth: '380px',
        }"
      >
        <h3 id="vue-datepicker-dialog-title" :style="{ fontSize: '1rem', margin: '0 0 0.75rem' }">날짜 선택</h3>
        <label
          :style="{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.75rem', fontSize: '0.85rem' }"
        >
          <input v-model="inlinePickerWithTime" type="checkbox" />
          시간 포함
        </label>
        <div v-if="inlinePickerWithTime" :style="{ marginBottom: '0.5rem' }">
          <label for="vue-inline-dp-time" :style="{ fontSize: '0.8rem', marginRight: '8px' }">시각</label>
          <input id="vue-inline-dp-time" ref="inlinePickerTime" type="time" />
        </div>
        <div
          :style="{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '8px',
            fontSize: '0.85rem',
          }"
        >
          <label :style="{ display: 'flex', alignItems: 'center', gap: '6px' }">
            연도
            <input
              type="number"
              min="1900"
              max="2100"
              aria-label="달력 연도"
              :value="inlinePickerCursor.getFullYear()"
              :style="{ width: '5.5rem', padding: '0.25rem 0.35rem' }"
              @input="onInlinePickerYearInput"
            />
          </label>
          <label :style="{ display: 'flex', alignItems: 'center', gap: '6px' }">
            월
            <input
              type="number"
              min="1"
              max="12"
              aria-label="달력 월"
              :value="inlinePickerCursor.getMonth() + 1"
              :style="{ width: '3.5rem', padding: '0.25rem 0.35rem' }"
              @input="onInlinePickerMonthInput"
            />
          </label>
        </div>
        <div
          ref="inlinePickerGrid"
          role="grid"
          tabindex="0"
          aria-label="달력 그리드"
          :style="{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, minmax(2rem, 1fr))',
            gap: '4px',
            padding: '8px',
            outline: '1px dashed #ccc',
          }"
        >
          <div
            v-for="(cell, i) in inlinePickerCells"
            :key="i"
            role="gridcell"
            tabindex="-1"
            :data-datepicker-day="formatLocalDateKey(cell.date)"
            :style="{
              textAlign: 'center',
              fontSize: '0.8rem',
              opacity: cell.inCurrentMonth ? 1 : 0.35,
              fontWeight: isSameDay(cell.date, inlinePickerCursor) ? 700 : 400,
              background:
                inlinePickerValue && isSameDay(cell.date, inlinePickerValue)
                  ? '#bbdefb'
                  : isSameDay(cell.date, inlinePickerCursor)
                    ? '#eee'
                    : 'transparent',
              cursor: 'pointer',
              userSelect: 'none',
            }"
          >
            {{ cell.date.getDate() }}
          </div>
        </div>
        <button type="button" :style="{ marginTop: '0.75rem' }" @click="closeDatePickerDialog()">닫기</button>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Table (createTableModel)</h2>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }">
        <code>@headless-ui-toolkit/data</code> 헤드리스 정렬 모델 + <code>getPageSlice</code> 페이징. 헤더 클릭: 오름 → 내림 →
        정렬 해제.
      </p>
      <table class="pg-data-table">
        <thead>
          <tr>
            <th scope="col" :aria-sort="tableAriaSort('name')">
              <button type="button" class="pg-data-table__sort-btn" @click="onTableSortHeader('name')">
                이름
              </button>
            </th>
            <th scope="col" :aria-sort="tableAriaSort('dept')">
              <button type="button" class="pg-data-table__sort-btn" @click="onTableSortHeader('dept')">
                팀
              </button>
            </th>
            <th scope="col" :aria-sort="tableAriaSort('score')">
              <button type="button" class="pg-data-table__sort-btn" @click="onTableSortHeader('score')">
                점수
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in tablePageRows" :key="row.id">
            <td>{{ row.name }}</td>
            <td>{{ row.dept }}</td>
            <td>{{ row.score }}</td>
          </tr>
        </tbody>
      </table>
      <div class="pg-data-table__pager">
        <button
          type="button"
          :disabled="tableTotalPages === 0 || tableSafePage <= 0"
          @click="tablePage = clampPage(tablePage - 1, tableTotalPages)"
        >
          이전
        </button>
        <span>
          {{ tableTotalPages === 0 ? "0" : tableSafePage + 1 }} / {{ tableTotalPages }} 페이지 (행
          {{ tableSorted.length }}개)
        </span>
        <button
          type="button"
          :disabled="tableTotalPages === 0 || tableSafePage >= tableTotalPages - 1"
          @click="tablePage = clampPage(tablePage + 1, tableTotalPages)"
        >
          다음
        </button>
      </div>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">HTTP (createHttpClient)</h2>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }">
        <code>baseUrl</code> + <code>GET /posts/1</code> (JSONPlaceholder). 네트워크 필요.
      </p>
      <button type="button" :disabled="httpLoading" @click="httpFetchDemo">
        {{ httpLoading ? "요청 중…" : "GET posts/1" }}
      </button>
      <p v-if="httpErr" role="alert" :style="{ color: '#c5221f', fontSize: '0.8rem', marginTop: '0.5rem' }">
        {{ httpErr }}
      </p>
      <pre
        v-if="httpJson"
        :style="{
          marginTop: '0.5rem',
          padding: '0.5rem',
          fontSize: '0.75rem',
          background: '#f5f5f5',
          overflow: 'auto',
          maxHeight: '12rem',
        }"
      >{{ httpJson }}</pre>
    </section>

    <section :style="{ marginBottom: '2rem' }">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">File Input</h2>
      <p :style="{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' }">
        <code>createFileInput</code> — 드래그앤드롭 + 버튼 클릭.
        <code>preview: true</code>, <code>accept: image/*,.pdf</code>, 최대 5MB, 5개.
      </p>
      <div
        ref="fileDropzone"
        :style="{
          border: fileInputDragging ? '2px solid #3b82f6' : '2px dashed #ccc',
          borderRadius: '8px',
          padding: '2rem 1rem',
          textAlign: 'center',
          background: fileInputDragging ? '#eff6ff' : '#fafafa',
          transition: 'border-color 0.15s, background 0.15s',
          marginBottom: '0.75rem',
        }"
      >
        <p :style="{ margin: 0, color: '#888' }">파일을 여기에 드래그하거나</p>
        <button
          ref="fileTriggerEl"
          type="button"
          :style="{ marginTop: '0.5rem', padding: '0.35rem 1rem', cursor: 'pointer' }"
        >
          파일 선택
        </button>
      </div>
      <div v-if="fileInputFiles.length > 0">
        <div :style="{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }">
          <span :style="{ fontSize: '0.85rem', color: '#555' }">{{ fileInputFiles.length }}개 파일</span>
          <button type="button" :style="{ fontSize: '0.8rem', cursor: 'pointer' }" @click="fileClear">
            전체 삭제
          </button>
        </div>
        <ul :style="{ listStyle: 'none', padding: 0, margin: 0 }">
          <li
            v-for="entry in fileInputFiles"
            :key="entry.id"
            :style="{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.35rem 0',
              borderBottom: '1px solid #eee',
              fontSize: '0.85rem',
            }"
          >
            <img
              v-if="entry.previewUrl"
              :src="entry.previewUrl"
              alt=""
              :style="{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '4px', flexShrink: 0 }"
            />
            <span :style="{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }">
              {{ entry.file.name }}
            </span>
            <span :style="{ color: '#999', fontSize: '0.75rem', flexShrink: 0 }">
              {{ (entry.file.size / 1024).toFixed(1) }} KB
            </span>
            <button
              type="button"
              :style="{ cursor: 'pointer', fontSize: '0.75rem', color: '#e11d48' }"
              @click="fileRemove(entry.id)"
            >
              삭제
            </button>
          </li>
        </ul>
      </div>
    </section>

    <section class="playground-button-demo">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">Button (setButtonState)</h2>
      <p :style="{ fontSize: '0.8rem', color: '#555', marginBottom: '0.5rem' }">
        아래 스타일은 플레이그라운드용. DOM에는 data-state·data-loading·disabled 등이 붙습니다.
      </p>
      <button ref="btnDemo" type="button" class="playground-button-demo__target">토글 버튼</button>
      <p
        aria-live="polite"
        :style="{
          fontSize: '0.75rem',
          fontFamily: 'ui-monospace, monospace',
          marginTop: '8px',
          color: '#333',
        }"
      >
        상태: pressed={{ btnState.pressed }}, loading={{ btnState.loading }}, disabled={{ btnState.disabled }}
      </p>
      <div
        :style="{
          display: 'flex',
          gap: '8px',
          flexWrap: 'wrap',
          marginTop: '8px',
        }"
      >
        <button type="button" @click="togglePressed">pressed</button>
        <button type="button" @click="toggleDisabled">disabled</button>
        <button type="button" @click="toggleLoading">loading</button>
      </div>
    </section>

    <section class="pg-style-guide" style="margin-top: 2rem">
      <h2 :style="{ fontSize: '1rem', marginBottom: '0.5rem' }">CSS는 어떻게 입히나요?</h2>
      <p class="pg-style-guide__lead">
        라이브러리는 스타일 파일을 넣지 않습니다. 제품 CSS에서
        <code>data-state</code>, <code>data-loading</code>, <code>disabled</code> 등을 선택해 입히면
        됩니다. 아래는 같은 <code>setButtonState</code>에 서로 다른 클래스를 붙인 예입니다.
      </p>
      <table class="pg-style-table">
        <thead>
          <tr>
            <th>DOM / 속성</th>
            <th>용도</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>data-state="on" | "off"</code></td>
            <td>토글·pressed</td>
          </tr>
          <tr>
            <td><code>data-loading</code> / <code>aria-busy</code></td>
            <td>로딩</td>
          </tr>
          <tr>
            <td><code>disabled</code> / <code>data-disabled</code></td>
            <td>비활성</td>
          </tr>
        </tbody>
      </table>
      <pre class="pg-code-block">/* 제품 CSS 예시 */
.my-button[data-state="on"] {
  background: var(--brand);
}
.my-button[data-loading] {
  opacity: 0.7;
}</pre>
      <p class="pg-style-guide__lead" style="margin-bottom: 0.5rem">
        <span class="pg-style-guide__controls-label">공통 상태:</span>
      </p>
      <div class="pg-style-guide__controls">
        <button type="button" @click="toggleStylePressed">pressed</button>
        <button type="button" @click="toggleStyleDisabled">disabled</button>
        <button type="button" @click="toggleStyleLoading">loading</button>
      </div>
      <p class="pg-style-guide__log" aria-live="polite">
        DOM: pressed={{ styleCompare.pressed }}, loading={{ styleCompare.loading }}, disabled={{
          styleCompare.disabled
        }}
      </p>
      <div class="pg-compare-grid">
        <div class="pg-compare-card">
          <h3>변형 A · 캡슐</h3>
          <p><code>.pg-variant-pill</code></p>
          <div class="pg-compare-btn-wrap">
            <button ref="styleRefA" type="button" class="pg-variant-pill">Pill</button>
          </div>
        </div>
        <div class="pg-compare-card">
          <h3>변형 B · 고스트</h3>
          <p><code>.pg-variant-ghost</code></p>
          <div class="pg-compare-btn-wrap">
            <button ref="styleRefB" type="button" class="pg-variant-ghost">Ghost</button>
          </div>
        </div>
        <div class="pg-compare-card">
          <h3>변형 C · 아웃라인</h3>
          <p><code>.pg-variant-outline</code></p>
          <div class="pg-compare-btn-wrap">
            <button ref="styleRefC" type="button" class="pg-variant-outline">Outline</button>
          </div>
        </div>
      </div>
    </section>
      </div>
    </main>
  </div>
</template>
