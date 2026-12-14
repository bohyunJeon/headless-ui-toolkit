import { CommonModule } from "@angular/common";
import {
  AfterViewChecked,
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
} from "@angular/core";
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
import { isSameDay, startOfMonth } from "date-fns";
import {
  createAccordion,
  createCalendarMonthBehavior,
  createCombobox,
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
  type ButtonState,
  type CalendarMonthController,
  type ComboboxController,
  type DialogController,
  type DisclosureController,
  type InlineDatePickerController,
  type DropdownMenuController,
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
import { buildNavigationBreadcrumb } from "@headless-ui-toolkit/navigation";
import type { NavigationItem } from "@headless-ui-toolkit/navigation";
import { createHttpClient, parseJson } from "@headless-ui-toolkit/http";
import { createRouter, matchPattern, parseQuery, type Router } from "@headless-ui-toolkit/router";
import { PLAYGROUND_NAV_ITEMS } from "./playground-nav-items.js";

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

const DEMO_FIELD_IDS = createFormFieldIds("ng-pg-field");

@Component({
  selector: "app-root",
  imports: [CommonModule],
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
})
export class AppComponent implements AfterViewInit, AfterViewChecked, OnDestroy {
  readonly styleGuideCode = `/* 제품 CSS 예시 */
.my-button[data-state="on"] {
  background: var(--brand);
}
.my-button[data-loading] {
  opacity: 0.7;
}`;

  tabLog = "";
  disclosureOpen = false;
  popoverOpen = false;
  popoverPlacement: PopoverPlacement = "bottom";
  menuLog = "";
  readonly selectOptions = ["Apple", "Banana", "Cherry"] as const;
  selectLabel = "Apple";
  comboQuery = "";
  comboListOpen = false;
  accordionMultiOpenDesc = "없음";
  rangeDataState = "in-range";
  numberDisplay = "10";
  paletteQuery = "";
  paletteLog = "";
  treeExpanded = false;
  readonly paletteActions = ["검색: 파일 열기", "명령: 저장", "명령: 설정으로 이동"] as const;
  fieldDemoError = false;
  readonly demoFieldIds = DEMO_FIELD_IDS;
  dialogAgree = false;
  dialogAgreeError = false;
  switchOn = false;
  calCursor = new Date();
  inlinePickerWithTime = false;
  inlinePickerValue: Date | null = null;
  inlinePickerCursor = new Date();
  readonly formatLocalDateKey = formatLocalDateKey;
  routerPath = "";
  routerReady = false;
  httpLoading = false;
  httpJson = "";
  httpError = "";
  btnState: ButtonState = { pressed: false, disabled: false, loading: false };
  styleCompare: ButtonState = { pressed: false, disabled: false, loading: false };

  @ViewChild("tabsRoot", { read: ElementRef }) tabsRoot?: ElementRef<HTMLElement>;
  @ViewChild("dialogTrigger") dialogTrigger?: ElementRef<HTMLElement>;
  @ViewChild("dialogContent") dialogContent?: ElementRef<HTMLElement>;
  @ViewChild("dialogValidationTrigger") dialogValidationTrigger?: ElementRef<HTMLElement>;
  @ViewChild("dialogValidationContent") dialogValidationContent?: ElementRef<HTMLElement>;
  @ViewChild("disclosureTrigger") disclosureTrigger?: ElementRef<HTMLElement>;
  @ViewChild("disclosureContent") disclosureContent?: ElementRef<HTMLElement>;
  @ViewChild("popoverTrigger") popoverTrigger?: ElementRef<HTMLElement>;
  @ViewChild("popoverContent") popoverContent?: ElementRef<HTMLElement>;
  @ViewChild("menuTrigger") menuTrigger?: ElementRef<HTMLElement>;
  @ViewChild("menuEl") menuEl?: ElementRef<HTMLElement>;
  @ViewChild("selectTrigger") selectTrigger?: ElementRef<HTMLElement>;
  @ViewChild("selectListbox") selectListbox?: ElementRef<HTMLElement>;
  @ViewChild("comboInput") comboInput?: ElementRef<HTMLInputElement>;
  @ViewChild("comboListbox") comboListbox?: ElementRef<HTMLElement>;
  @ViewChild("toastRegionEl") toastRegionEl?: ElementRef<HTMLElement>;
  @ViewChild("toastAssertiveRegionEl") toastAssertiveRegionEl?: ElementRef<HTMLElement>;
  @ViewChild("accordionRootEl") accordionRootEl?: ElementRef<HTMLElement>;
  @ViewChild("accordionMultiRootEl") accordionMultiRootEl?: ElementRef<HTMLElement>;
  @ViewChild("tooltipTr") tooltipTr?: ElementRef<HTMLElement>;
  @ViewChild("tooltipCt") tooltipCt?: ElementRef<HTMLElement>;
  @ViewChild("paletteDialogCt") paletteDialogCt?: ElementRef<HTMLElement>;
  @ViewChild("paletteIn") paletteIn?: ElementRef<HTMLInputElement>;
  @ViewChild("paletteLb") paletteLb?: ElementRef<HTMLElement>;
  @ViewChild("treeRootEl") treeRootEl?: ElementRef<HTMLElement>;
  @ViewChild("toolbarRootEl") toolbarRootEl?: ElementRef<HTMLElement>;
  @ViewChild("rangeIn") rangeIn?: ElementRef<HTMLInputElement>;
  @ViewChild("numberIn") numberIn?: ElementRef<HTMLInputElement>;
  @ViewChild("fieldDemoInput") fieldDemoInput?: ElementRef<HTMLInputElement>;
  @ViewChild("switchRoot") switchRoot?: ElementRef<HTMLElement>;
  @ViewChild("calGrid") calGrid?: ElementRef<HTMLElement>;
  @ViewChild("datePickerField") datePickerField?: ElementRef<HTMLInputElement>;
  @ViewChild("datePickerPanel") datePickerPanel?: ElementRef<HTMLElement>;
  @ViewChild("inlinePickerGrid") inlinePickerGrid?: ElementRef<HTMLElement>;
  @ViewChild("inlinePickerTime") inlinePickerTime?: ElementRef<HTMLInputElement>;
  @ViewChild("btnDemo") btnDemo?: ElementRef<HTMLElement>;
  @ViewChild("styleRefA") styleRefA?: ElementRef<HTMLElement>;
  @ViewChild("styleRefB") styleRefB?: ElementRef<HTMLElement>;
  @ViewChild("styleRefC") styleRefC?: ElementRef<HTMLElement>;

  private tabsCtrl: TabsController | null = null;
  private dialogCtrl: DialogController | null = null;
  private dialogValidationCtrl: DialogController | null = null;
  private datePickerDialogCtrl: DialogController | null = null;
  private disclosureCtrl: DisclosureController | null = null;
  private popoverCtrl: PopoverController | null = null;
  private menuCtrl: DropdownMenuController | null = null;
  private selectCtrl: SelectController | null = null;
  private comboCtrl: ComboboxController | null = null;
  private toastCtrl: ToastRegionController | null = null;
  private toastAssertiveCtrl: ToastRegionController | null = null;
  private accordionCtrl: AccordionController | null = null;
  private accordionMultiCtrl: AccordionController | null = null;
  private tooltipCtrl: TooltipController | null = null;
  private paletteDialogCtrl: DialogController | null = null;
  private paletteCmdCtrl: ComboboxController | null = null;
  private treeCtrl: TreeViewController | null = null;
  private toolbarCtrl: ToolbarController | null = null;
  private rangeCtrl: ReturnType<typeof createRangeSlider> | null = null;
  private numberCtrl: ReturnType<typeof createNumberInput> | null = null;
  private switchCtrl: SwitchController | null = null;
  private calCtrl: CalendarMonthController | null = null;
  private inlinePickerCtrl: InlineDatePickerController | null = null;
  private inlinePickerPresentationDirty = false;
  private spaRouter: Router | null = null;
  private routerUnsub: (() => void) | null = null;
  private paletteHotkeyCleanup: (() => void) | null = null;

  private readonly httpClient = createHttpClient({
    baseUrl: "https://jsonplaceholder.typicode.com",
    timeoutMs: 15000,
  });

  private readonly tableModel = createTableModel(TABLE_ROWS, TABLE_COLUMNS);
  tablePage = 0;

  constructor(private readonly ngZone: NgZone) {}

  get tableSorted(): DemoRow[] {
    return this.tableModel.getSortedRows();
  }

  get tableTotalPages(): number {
    return getTotalPages(this.tableSorted.length, TABLE_PAGE_SIZE);
  }

  get tableSafePage(): number {
    return clampPage(this.tablePage, this.tableTotalPages);
  }

  get tablePageRows(): DemoRow[] {
    return getPageSlice(this.tableSorted, this.tableSafePage, TABLE_PAGE_SIZE);
  }

  tableAriaSort(columnId: string): "ascending" | "descending" | "none" {
    const s = this.tableModel.getSort();
    if (s.columnId !== columnId) return "none";
    return s.direction === "asc" ? "ascending" : "descending";
  }

  onTableSortHeader(columnId: string): void {
    const cur = this.tableModel.getSort();
    if (cur.columnId !== columnId) {
      this.tableModel.setSort(columnId, "asc");
    } else if (cur.direction === "asc") {
      this.tableModel.setSort(columnId, "desc");
    } else {
      this.tableModel.setSort(null, null);
    }
    this.tablePage = 0;
  }

  prevTablePage(): void {
    this.tablePage = clampPage(this.tablePage - 1, this.tableTotalPages);
  }

  nextTablePage(): void {
    this.tablePage = clampPage(this.tablePage + 1, this.tableTotalPages);
  }

  trackByRowId(_: number, row: DemoRow): number {
    return row.id;
  }

  get calendarCells() {
    return buildMonthGrid(startOfMonth(this.calCursor), { weekStartsOn: 0 });
  }

  get calMonthLabel(): string {
    return startOfMonth(this.calCursor).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
    });
  }

  get inlinePickerCells(): MonthGridCell[] {
    return buildMonthGrid(startOfMonth(this.inlinePickerCursor), { weekStartsOn: 0 });
  }

  get datePickerDisplay(): string {
    if (!this.inlinePickerValue) return "";
    return this.inlinePickerWithTime
      ? this.inlinePickerValue.toLocaleString("ko-KR")
      : this.inlinePickerValue.toLocaleDateString("ko-KR");
  }

  get routerPathOnly(): string {
    return this.routerPath.split("?")[0] ?? "";
  }

  get routerMatchDemo(): { params: Record<string, string> } | null {
    return matchPattern("/demo/:id", this.routerPathOnly);
  }

  get routerQueryParsed(): Record<string, string> {
    const p = this.routerPath;
    const q = p.indexOf("?");
    return parseQuery(q >= 0 ? p.slice(q) : "");
  }

  get playgroundView(): "home" | "demos" | "router" | "nav" {
    const p = (this.routerPathOnly.replace(/\/$/, "") || "/") as string;
    if (p === "/" || p === "/playground") return "home";
    if (p === "/playground/demos") return "demos";
    if (p === "/playground/router") return "router";
    if (p.startsWith("/playground/nav")) return "nav";
    return "home";
  }

  get pgNavActiveId(): string | null {
    const pathOnly = this.routerPathOnly;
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
  }

  get pgNavCrumbs(): NavigationItem[] {
    return buildNavigationBreadcrumb(PLAYGROUND_NAV_ITEMS, this.pgNavActiveId, {
      excludeDecorative: true,
    });
  }

  navTo(event: Event, path: string): void {
    event.preventDefault();
    this.routerPush(path);
  }

  get comboFiltered(): string[] {
    return ["React", "Vue", "Angular"].filter((x) =>
      x.toLowerCase().includes(this.comboQuery.toLowerCase()),
    );
  }

  get paletteFiltered(): readonly string[] {
    return this.paletteActions.filter((x) =>
      x.toLowerCase().includes(this.paletteQuery.toLowerCase()),
    );
  }

  isCursorDay(cell: { date: Date }): boolean {
    return isSameDay(cell.date, this.calCursor);
  }

  trackByIdx(i: number): number {
    return i;
  }

  private mountPopover(): void {
    this.popoverCtrl?.destroy();
    this.popoverCtrl = null;
    const popTr = this.popoverTrigger?.nativeElement;
    const popCt = this.popoverContent?.nativeElement;
    if (popTr && popCt) {
      this.popoverCtrl = createPopover({
        trigger: popTr,
        content: popCt,
        placement: this.popoverPlacement,
        onOpenChange: (o) => {
          this.ngZone.run(() => {
            this.popoverOpen = o;
          });
        },
      });
    }
  }

  onPopoverPlacementChange(event: Event): void {
    const v = (event.target as HTMLSelectElement).value as PopoverPlacement;
    this.popoverPlacement = v;
    this.mountPopover();
  }

  ngAfterViewInit(): void {
    const tabsEl = this.tabsRoot?.nativeElement;
    if (tabsEl) {
      this.tabsCtrl = createTabs({
        root: tabsEl,
        orientation: "horizontal",
        onChange: (i) => {
          this.ngZone.run(() => {
            this.tabLog = `선택된 탭 인덱스: ${i}`;
          });
        },
      });
    }

    const content = this.dialogContent?.nativeElement;
    if (content) {
      this.dialogCtrl = createDialog({
        content,
        trigger: this.dialogTrigger?.nativeElement,
        closeOnEscape: true,
      });
    }

    const validationContent = this.dialogValidationContent?.nativeElement;
    if (validationContent) {
      this.dialogValidationCtrl = createDialog({
        content: validationContent,
        trigger: this.dialogValidationTrigger?.nativeElement,
        closeOnEscape: true,
        validateFormsOnClose: true,
        onBeforeClose: () => {
          if (!this.dialogAgree) {
            this.ngZone.run(() => {
              this.dialogAgreeError = true;
            });
            return false;
          }
          this.ngZone.run(() => {
            this.dialogAgreeError = false;
          });
          return true;
        },
        onOpenChange: (open) => {
          if (open) {
            this.ngZone.run(() => {
              this.dialogAgree = false;
              this.dialogAgreeError = false;
            });
          }
        },
      });
    }

    const discTr = this.disclosureTrigger?.nativeElement;
    const discCt = this.disclosureContent?.nativeElement;
    if (discTr && discCt) {
      this.disclosureCtrl = createDisclosure({
        trigger: discTr,
        content: discCt,
        onOpenChange: (open) => {
          this.ngZone.run(() => {
            this.disclosureOpen = open;
          });
        },
      });
    }

    this.mountPopover();

    const menTr = this.menuTrigger?.nativeElement;
    const menEl = this.menuEl?.nativeElement;
    if (menTr && menEl) {
      this.menuCtrl = createDropdownMenu({
        trigger: menTr,
        menu: menEl,
        onSelect: (item) => {
          this.ngZone.run(() => {
            this.menuLog = item.textContent?.trim() ?? "";
          });
        },
      });
    }

    const selTr = this.selectTrigger?.nativeElement;
    const selLb = this.selectListbox?.nativeElement;
    if (selTr && selLb) {
      this.selectCtrl = createSelect({
        trigger: selTr,
        listbox: selLb,
        initialSelectedIndex: 0,
        onChange: (_i, opt) => {
          this.ngZone.run(() => {
            this.selectLabel = opt.textContent?.trim() ?? "";
          });
        },
      });
    }

    const cbIn = this.comboInput?.nativeElement;
    const cbLb = this.comboListbox?.nativeElement;
    if (cbIn && cbLb) {
      this.comboCtrl = createCombobox({
        input: cbIn,
        listbox: cbLb,
        onOpenChange: (open) => {
          this.ngZone.run(() => {
            this.comboListOpen = open;
          });
        },
        onChange: (_i, opt) => {
          this.ngZone.run(() => {
            this.comboQuery = opt.textContent?.trim() ?? "";
          });
        },
      });
      this.comboCtrl.syncOptions();
    }

    this.mountNewPrimitives();
    const paletteHotkey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        this.paletteDialogCtrl?.open();
      }
    };
    window.addEventListener("keydown", paletteHotkey);
    this.paletteHotkeyCleanup = () => window.removeEventListener("keydown", paletteHotkey);

    const fieldEl = this.fieldDemoInput?.nativeElement;
    if (fieldEl) {
      setFieldInvalid(fieldEl, this.fieldDemoError);
      setAriaDescribedBy(
        fieldEl,
        this.fieldDemoError
          ? [DEMO_FIELD_IDS.descriptionId, DEMO_FIELD_IDS.errorId]
          : [DEMO_FIELD_IDS.descriptionId],
      );
    }

    const sw = this.switchRoot?.nativeElement;
    if (sw) {
      this.switchCtrl = createSwitch(sw, {
        checked: this.switchOn,
        onChange: (v) => {
          this.ngZone.run(() => {
            this.switchOn = v;
          });
        },
      });
    }

    const grid = this.calGrid?.nativeElement;
    if (grid) {
      this.calCtrl = createCalendarMonthBehavior({
        root: grid,
        initialDate: new Date(),
        onCursorChange: (d) => {
          this.ngZone.run(() => {
            this.calCursor = new Date(d);
          });
        },
      });
    }

    this.mountInlineDatePicker();

    const dpField = this.datePickerField?.nativeElement;
    const dpPanel = this.datePickerPanel?.nativeElement;
    if (dpField && dpPanel) {
      this.datePickerDialogCtrl = createDialog({
        content: dpPanel,
        trigger: dpField,
        closeOnEscape: true,
        onOpenChange: (open) => {
          if (open) queueMicrotask(() => this.inlinePickerCtrl?.refreshPresentation());
        },
      });
    }

    const base = document.querySelector("base")?.getAttribute("href")?.replace(/\/$/, "") || "";
    this.spaRouter = createRouter(base ? { basePath: base } : undefined);
    this.routerPath = this.spaRouter.getPath();
    this.routerUnsub = this.spaRouter.subscribe(() => {
      this.ngZone.run(() => {
        this.routerPath = this.spaRouter!.getPath();
      });
    });
    this.ngZone.run(() => {
      this.routerReady = true;
    });

    this.applyButtonState();
    this.applyStyleCompare();
  }

  ngAfterViewChecked(): void {
    if (this.inlinePickerPresentationDirty && this.inlinePickerCtrl) {
      this.inlinePickerPresentationDirty = false;
      this.inlinePickerCtrl.refreshPresentation();
    }
  }

  ngOnDestroy(): void {
    this.paletteHotkeyCleanup?.();
    this.paletteHotkeyCleanup = null;
    this.toastCtrl?.destroy();
    this.toastCtrl = null;
    this.toastAssertiveCtrl?.destroy();
    this.toastAssertiveCtrl = null;
    this.accordionCtrl?.destroy();
    this.accordionCtrl = null;
    this.accordionMultiCtrl?.destroy();
    this.accordionMultiCtrl = null;
    this.tooltipCtrl?.destroy();
    this.tooltipCtrl = null;
    this.paletteCmdCtrl?.destroy();
    this.paletteCmdCtrl = null;
    this.paletteDialogCtrl?.destroy();
    this.paletteDialogCtrl = null;
    this.treeCtrl?.destroy();
    this.treeCtrl = null;
    this.toolbarCtrl?.destroy();
    this.toolbarCtrl = null;
    this.rangeCtrl?.destroy();
    this.rangeCtrl = null;
    this.numberCtrl?.destroy();
    this.numberCtrl = null;
    this.tabsCtrl?.destroy();
    this.tabsCtrl = null;
    this.dialogCtrl?.destroy();
    this.dialogCtrl = null;
    this.dialogValidationCtrl?.destroy();
    this.dialogValidationCtrl = null;
    this.datePickerDialogCtrl?.destroy();
    this.datePickerDialogCtrl = null;
    this.disclosureCtrl?.destroy();
    this.disclosureCtrl = null;
    this.popoverCtrl?.destroy();
    this.popoverCtrl = null;
    this.menuCtrl?.destroy();
    this.menuCtrl = null;
    this.selectCtrl?.destroy();
    this.selectCtrl = null;
    this.comboCtrl?.destroy();
    this.comboCtrl = null;
    this.switchCtrl?.destroy();
    this.switchCtrl = null;
    this.calCtrl?.destroy();
    this.calCtrl = null;
    this.inlinePickerCtrl?.destroy();
    this.inlinePickerCtrl = null;
    this.routerUnsub?.();
    this.routerUnsub = null;
    this.spaRouter = null;
  }

  routerPush(path: string): void {
    this.spaRouter?.push(path);
  }

  routerReplace(path: string): void {
    this.spaRouter?.replace(path);
  }

  async httpFetchDemo(): Promise<void> {
    this.httpLoading = true;
    this.httpError = "";
    this.httpJson = "";
    try {
      const res = await this.httpClient.get("/posts/1");
      const data = await parseJson<{ id: number; title: string; userId: number }>(res);
      this.ngZone.run(() => {
        this.httpJson = JSON.stringify(data, null, 2);
      });
    } catch (e) {
      this.ngZone.run(() => {
        this.httpError = e instanceof Error ? e.message : String(e);
      });
    } finally {
      this.ngZone.run(() => {
        this.httpLoading = false;
      });
    }
  }

  openPaletteDialog(): void {
    this.paletteDialogCtrl?.open();
  }

  closePaletteDialog(): void {
    this.paletteDialogCtrl?.close();
  }

  pushDemoToast(): void {
    this.toastCtrl?.push({ message: "저장되었습니다.", durationMs: 3500 });
  }

  pushDemoToastSticky(): void {
    this.toastCtrl?.push({ message: "닫기 전까지 유지", durationMs: 0 });
  }

  pushDemoToastAssertive(): void {
    this.toastAssertiveCtrl?.push({ message: "중요 알림 (assertive)", durationMs: 4000 });
  }

  setTooltipPlacement(p: PopoverPlacement): void {
    this.tooltipCtrl?.setPlacement(p);
  }

  onRangeContractInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.rangeDataState = el.getAttribute("data-state") ?? "";
  }

  onNumberDemoInput(event: Event): void {
    this.numberDisplay = (event.target as HTMLInputElement).value;
  }

  onPaletteQueryInput(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.paletteQuery = el.value;
    queueMicrotask(() => this.paletteCmdCtrl?.syncOptions());
  }

  private mountNewPrimitives(): void {
    const toastEl = this.toastRegionEl?.nativeElement;
    if (toastEl) {
      this.toastCtrl = createToastRegion(toastEl);
    }
    const toastAs = this.toastAssertiveRegionEl?.nativeElement;
    if (toastAs) {
      this.toastAssertiveCtrl = createToastRegion(toastAs, { politeness: "assertive" });
    }
    const accRoot = this.accordionRootEl?.nativeElement;
    if (accRoot) {
      this.accordionCtrl = createAccordion({ root: accRoot, type: "single" });
    }
    const accMulti = this.accordionMultiRootEl?.nativeElement;
    if (accMulti) {
      this.accordionMultiCtrl = createAccordion({
        root: accMulti,
        type: "multiple",
        onOpenChange: (indices) => {
          const arr = [...indices].sort((a, b) => a - b);
          this.ngZone.run(() => {
            this.accordionMultiOpenDesc = arr.length ? arr.join(", ") : "없음";
          });
        },
      });
    }
    const tt = this.tooltipTr?.nativeElement;
    const tc = this.tooltipCt?.nativeElement;
    if (tt && tc) {
      this.tooltipCtrl = createTooltip({ trigger: tt, content: tc, openDelayMs: 250, placement: "top" });
    }
    const dlg = this.paletteDialogCt?.nativeElement;
    const pin = this.paletteIn?.nativeElement;
    const plb = this.paletteLb?.nativeElement;
    if (dlg && pin && plb) {
      this.paletteDialogCtrl = createDialog({
        content: dlg,
        closeOnEscape: true,
        onOpenChange: (open) => {
          if (!open) {
            this.ngZone.run(() => {
              this.paletteQuery = "";
            });
          }
        },
      });
      this.paletteCmdCtrl = createCommandPalette({
        input: pin,
        listbox: plb,
        initialOpen: true,
        onChange: (_i, opt) => {
          this.ngZone.run(() => {
            this.paletteLog = opt.textContent?.trim() ?? "";
            this.paletteQuery = "";
            this.paletteDialogCtrl?.close();
          });
        },
        onEscape: () => {
          if (this.paletteQuery.length > 0) {
            this.ngZone.run(() => {
              this.paletteQuery = "";
            });
            return true;
          }
          return false;
        },
      });
      this.paletteCmdCtrl.syncOptions();
    }
    const tree = this.treeRootEl?.nativeElement;
    if (tree) {
      this.treeCtrl = createTreeView({
        root: tree,
        onToggleExpand: (_item, expanded) => {
          this.ngZone.run(() => {
            this.treeExpanded = expanded;
          });
          queueMicrotask(() => this.treeCtrl?.syncItems());
        },
      });
      this.treeCtrl.syncItems();
    }
    const tb = this.toolbarRootEl?.nativeElement;
    if (tb) {
      this.toolbarCtrl = createToolbar({ root: tb });
    }
    const ri = this.rangeIn?.nativeElement;
    if (ri) {
      this.rangeCtrl = createRangeSlider(ri);
      const ds = ri.getAttribute("data-state");
      if (ds) {
        this.ngZone.run(() => {
          this.rangeDataState = ds;
        });
      }
    }
    const ni = this.numberIn?.nativeElement;
    if (ni) {
      this.numberCtrl = createNumberInput(ni);
    }
  }

  toggleDialog(): void {
    this.dialogCtrl?.toggle();
  }

  toggleValidationDialog(): void {
    this.dialogValidationCtrl?.toggle();
  }

  forceCloseValidationDialog(): void {
    this.dialogValidationCtrl?.close({ force: true });
  }

  onDialogAgreeChange(event: Event): void {
    const el = event.target as HTMLInputElement;
    this.dialogAgree = el.checked;
    if (el.checked) {
      this.dialogAgreeError = false;
    }
  }

  onCalendarCellClick(cell: MonthGridCell): void {
    this.calCtrl?.setCursor(cell.date);
  }

  stepCalendarMonth(delta: number): void {
    this.calCtrl?.stepMonth(delta);
  }

  onCalendarCellKeydown(event: KeyboardEvent, cell: MonthGridCell): void {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.onCalendarCellClick(cell);
    }
  }

  private mountInlineDatePicker(): void {
    this.inlinePickerCtrl?.destroy();
    this.inlinePickerCtrl = null;
    const root = this.datePickerPanel?.nativeElement;
    const grid = this.inlinePickerGrid?.nativeElement;
    if (!root || !grid) return;
    this.inlinePickerCtrl = createInlineDatePicker({
      root,
      gridRoot: grid,
      withTime: this.inlinePickerWithTime,
      initialValue: this.inlinePickerValue ?? undefined,
      onValueChange: (v) => {
        this.ngZone.run(() => {
          this.inlinePickerValue = v;
          this.inlinePickerPresentationDirty = true;
        });
      },
      onCursorChange: (d) => {
        this.ngZone.run(() => {
          this.inlinePickerCursor = new Date(d);
          this.inlinePickerPresentationDirty = true;
        });
      },
    });
    const ti = this.inlinePickerTime?.nativeElement;
    if (this.inlinePickerWithTime && ti) {
      this.inlinePickerCtrl.setTimeInput(ti);
    }
  }

  onInlinePickerWithTimeChange(event: Event): void {
    this.inlinePickerWithTime = (event.target as HTMLInputElement).checked;
    setTimeout(() => this.mountInlineDatePicker(), 0);
  }

  onInlinePickerYearInput(event: Event): void {
    const y = (event.target as HTMLInputElement).valueAsNumber;
    if (!Number.isFinite(y)) return;
    const next = applyYearMonthPreserveDay(this.inlinePickerCursor, y, this.inlinePickerCursor.getMonth() + 1);
    this.inlinePickerCtrl?.setCursor(next);
    this.inlinePickerPresentationDirty = true;
  }

  onInlinePickerMonthInput(event: Event): void {
    const m = (event.target as HTMLInputElement).valueAsNumber;
    if (!Number.isFinite(m) || m < 1 || m > 12) return;
    const next = applyYearMonthPreserveDay(
      this.inlinePickerCursor,
      this.inlinePickerCursor.getFullYear(),
      m,
    );
    this.inlinePickerCtrl?.setCursor(next);
    this.inlinePickerPresentationDirty = true;
  }

  isInlinePickerCursorDay(cell: MonthGridCell): boolean {
    return isSameDay(cell.date, this.inlinePickerCursor);
  }

  isInlinePickerSelectedDay(cell: MonthGridCell): boolean {
    return this.inlinePickerValue !== null && isSameDay(cell.date, this.inlinePickerValue);
  }

  closeDatePickerDialog(): void {
    this.datePickerDialogCtrl?.close();
  }

  toggleBtnPressed(): void {
    this.btnState = { ...this.btnState, pressed: !this.btnState.pressed };
    this.applyButtonState();
  }

  toggleBtnDisabled(): void {
    this.btnState = { ...this.btnState, disabled: !this.btnState.disabled };
    this.applyButtonState();
  }

  toggleBtnLoading(): void {
    this.btnState = { ...this.btnState, loading: !this.btnState.loading };
    this.applyButtonState();
  }

  private applyButtonState(): void {
    const el = this.btnDemo?.nativeElement;
    if (el) setButtonState(el, this.btnState);
  }

  toggleStylePressed(): void {
    this.styleCompare = { ...this.styleCompare, pressed: !this.styleCompare.pressed };
    this.applyStyleCompare();
  }

  toggleStyleDisabled(): void {
    this.styleCompare = { ...this.styleCompare, disabled: !this.styleCompare.disabled };
    this.applyStyleCompare();
  }

  toggleStyleLoading(): void {
    this.styleCompare = { ...this.styleCompare, loading: !this.styleCompare.loading };
    this.applyStyleCompare();
  }

  private applyStyleCompare(): void {
    const s = this.styleCompare;
    for (const ref of [this.styleRefA, this.styleRefB, this.styleRefC]) {
      const el = ref?.nativeElement;
      if (el) setButtonState(el, s);
    }
  }

  onComboQueryInput(event: Event): void {
    this.comboQuery = (event.target as HTMLInputElement).value;
    this.comboCtrl?.syncOptions();
  }

  toggleFieldDemoError(): void {
    this.fieldDemoError = !this.fieldDemoError;
    const el = this.fieldDemoInput?.nativeElement;
    if (!el) return;
    setFieldInvalid(el, this.fieldDemoError);
    setAriaDescribedBy(
      el,
      this.fieldDemoError
        ? [DEMO_FIELD_IDS.descriptionId, DEMO_FIELD_IDS.errorId]
        : [DEMO_FIELD_IDS.descriptionId],
    );
  }
}
