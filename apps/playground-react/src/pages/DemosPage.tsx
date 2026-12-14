import { formatLocalDateKey, setButtonState } from "@headless-ui-toolkit/behaviors";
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
import { createHttpClient, parseJson } from "@headless-ui-toolkit/http";
import {
  useAccordion,
  useCalendarMonth,
  useInlineDatePicker,
  useCommandPalette,
  useCombobox,
  useDialog,
  useDisclosure,
  useDropdownMenu,
  useFileInput,
  useNumberInput,
  usePopover,
  useRangeSlider,
  useSelect,
  useSwitch,
  useTabs,
  useToastRegion,
  useToolbar,
  useTooltip,
  useTreeView,
  type FileEntry,
  type PopoverPlacement,
} from "@headless-ui-toolkit/react";
import { isSameDay, startOfMonth } from "date-fns";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";

const DEMO_FIELD_IDS = createFormFieldIds("pg-demo-field");

const POPOVER_PLACEMENTS = ["top", "bottom", "left", "right"] as const satisfies readonly PopoverPlacement[];

const httpClient = createHttpClient({
  baseUrl: "https://jsonplaceholder.typicode.com",
  timeoutMs: 15000,
});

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

/** 연·월만 바꿀 때 일(day)이 해당 월 말일을 넘으면 말일로 맞춘다. 소비 측에서 `setCursor`로 임의 UI를 붙일 때 활용한다. */
function applyYearMonthPreserveDay(cursor: Date, year: number, month1to12: number): Date {
  const lastDay = new Date(year, month1to12, 0).getDate();
  const day = Math.min(cursor.getDate(), lastDay);
  return new Date(year, month1to12 - 1, day);
}

export function DemosPage() {
  const [tabLog, setTabLog] = useState<string>("");
  const onTabChange = useCallback((index: number) => {
    setTabLog(`선택된 탭 인덱스: ${index}`);
  }, []);

  const { rootRef: tabsRootRef } = useTabs({ orientation: "horizontal", onChange: onTabChange });

  const { contentRef: dialogContentRef, triggerRef: dialogTriggerRef, toggle: dialogToggle } =
    useDialog({ closeOnEscape: true });

  const validationAgreeRef = useRef(false);
  const [validationAgreeError, setValidationAgreeError] = useState(false);
  const {
    contentRef: validationDialogContentRef,
    triggerRef: validationDialogTriggerRef,
    close: closeValidationDialog,
    toggle: toggleValidationDialog,
  } = useDialog({
    closeOnEscape: true,
    validateFormsOnClose: true,
    onBeforeClose: () => {
      if (!validationAgreeRef.current) {
        setValidationAgreeError(true);
        return false;
      }
      setValidationAgreeError(false);
      return true;
    },
    onOpenChange: (isOpen) => {
      if (isOpen) {
        validationAgreeRef.current = false;
        setValidationAgreeError(false);
      }
    },
  });

  const [switchOn, setSwitchOn] = useState(false);
  const { rootRef: switchRef } = useSwitch({
    checked: switchOn,
    onChange: setSwitchOn,
  });

  const [calCursor, setCalCursor] = useState(() => new Date());
  const { rootRef: calGridRef, setCursor: calSetCursor, stepMonth: calStepMonth } = useCalendarMonth({
    onCursorChange: (d) => setCalCursor(new Date(d)),
  });

  const [disclosureOpen, setDisclosureOpen] = useState(false);
  const { triggerRef: disclosureTriggerRef, contentRef: disclosureContentRef } = useDisclosure({
    onOpenChange: (open) => setDisclosureOpen(open),
  });

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverPlacement, setPopoverPlacement] = useState<PopoverPlacement>("bottom");
  const { triggerRef: popoverTriggerRef, contentRef: popoverContentRef } = usePopover({
    placement: popoverPlacement,
    onOpenChange: setPopoverOpen,
  });

  const [menuLog, setMenuLog] = useState("");
  const { triggerRef: menuTriggerRef, menuRef: menuRef } = useDropdownMenu({
    onSelect: (el) => setMenuLog(el.textContent?.trim() ?? ""),
  });

  const SELECT_OPTIONS = ["Apple", "Banana", "Cherry"] as const;
  const [selectLabel, setSelectLabel] = useState<string>(SELECT_OPTIONS[0]);
  const { triggerRef: selectTriggerRef, listboxRef: selectListboxRef } = useSelect({
    initialSelectedIndex: 0,
    onChange: (_i, opt) => setSelectLabel(opt.textContent?.trim() ?? ""),
  });

  const [comboQuery, setComboQuery] = useState("");
  const comboFiltered = useMemo(
    () =>
      ["React", "Vue", "Angular"].filter((x) => x.toLowerCase().includes(comboQuery.toLowerCase())),
    [comboQuery],
  );
  const [comboListOpen, setComboListOpen] = useState(false);
  const { inputRef: comboInputRef, listboxRef: comboListboxRef, syncOptions } = useCombobox({
    onChange: (_i, opt) => setComboQuery(opt.textContent?.trim() ?? ""),
    onOpenChange: setComboListOpen,
  });
  useLayoutEffect(() => {
    syncOptions();
  }, [comboFiltered, syncOptions]);

  const { regionRef: toastRegionRef, push: pushToast } = useToastRegion();
  const { regionRef: toastAssertiveRef, push: pushToastAssertive } = useToastRegion({
    politeness: "assertive",
  });
  const { rootRef: accordionRootRef } = useAccordion({ type: "single" });
  const [accordionMultiOpenDesc, setAccordionMultiOpenDesc] = useState("없음");
  const { rootRef: accordionMultiRootRef } = useAccordion({
    type: "multiple",
    onOpenChange: (indices) => {
      const arr = [...indices].sort((a, b) => a - b);
      setAccordionMultiOpenDesc(arr.length ? arr.join(", ") : "없음");
    },
  });
  const { triggerRef: tooltipTriggerRef, contentRef: tooltipContentRef, setPlacement: setTooltipPlacement } =
    useTooltip({
      placement: "top",
      openDelayMs: 250,
    });

  const [paletteLog, setPaletteLog] = useState("");
  const [paletteQuery, setPaletteQuery] = useState("");
  const paletteActions = useMemo(() => ["검색: 파일 열기", "명령: 저장", "명령: 설정으로 이동"], []);
  const paletteFiltered = useMemo(
    () => paletteActions.filter((x) => x.toLowerCase().includes(paletteQuery.toLowerCase())),
    [paletteActions, paletteQuery],
  );
  const {
    contentRef: paletteDialogContentRef,
    open: openPaletteDialog,
    close: closePaletteDialog,
  } = useDialog({
    closeOnEscape: true,
    onOpenChange: (open) => {
      if (!open) setPaletteQuery("");
    },
  });
  const {
    inputRef: paletteInputRef,
    listboxRef: paletteListboxRef,
    syncOptions: syncPaletteOptions,
  } = useCommandPalette({
    initialOpen: true,
    onChange: (_i: number, opt: HTMLElement) => {
      setPaletteLog(opt.textContent?.trim() ?? "");
      setPaletteQuery("");
      closePaletteDialog();
    },
    onEscape: () => {
      if (paletteQuery.length > 0) {
        setPaletteQuery("");
        return true;
      }
      return false;
    },
  });
  useLayoutEffect(() => {
    syncPaletteOptions();
  }, [paletteFiltered, syncPaletteOptions]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPaletteDialog();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPaletteDialog]);

  const [treeExpanded, setTreeExpanded] = useState(false);
  const { rootRef: treeRootRef, syncItems: syncTreeItems } = useTreeView({
    onToggleExpand: (_item: HTMLElement, expanded: boolean) => setTreeExpanded(expanded),
  });
  useLayoutEffect(() => {
    syncTreeItems();
  }, [treeExpanded, syncTreeItems]);

  const { rootRef: toolbarRootRef } = useToolbar();
  const { inputRef: rangeSliderRef } = useRangeSlider();
  const [rangeContractState, setRangeContractState] = useState("in-range");
  const { inputRef: numberInputRef } = useNumberInput();
  const [numberDemoValue, setNumberDemoValue] = useState("10");

  const [fieldDemoError, setFieldDemoError] = useState(false);
  const fieldDemoInputRef = useRef<HTMLInputElement>(null);
  useLayoutEffect(() => {
    const el = fieldDemoInputRef.current;
    if (!el) return;
    setFieldInvalid(el, fieldDemoError);
    setAriaDescribedBy(
      el,
      fieldDemoError
        ? [DEMO_FIELD_IDS.descriptionId, DEMO_FIELD_IDS.errorId]
        : [DEMO_FIELD_IDS.descriptionId],
    );
  }, [fieldDemoError]);

  const [httpLoading, setHttpLoading] = useState(false);
  const [httpJson, setHttpJson] = useState("");
  const [httpErr, setHttpErr] = useState("");
  const fetchHttpDemo = useCallback(async () => {
    setHttpLoading(true);
    setHttpErr("");
    setHttpJson("");
    try {
      const res = await httpClient.get("/posts/1");
      const data = await parseJson<{ id: number; title: string; userId: number }>(res);
      setHttpJson(JSON.stringify(data, null, 2));
    } catch (e) {
      setHttpErr(e instanceof Error ? e.message : String(e));
    } finally {
      setHttpLoading(false);
    }
  }, []);

  const onCalendarCellClick = useCallback((cell: MonthGridCell) => {
    calSetCursor(cell.date);
  }, [calSetCursor]);

  const onCalendarPrevMonth = useCallback(() => {
    calStepMonth(-1);
  }, [calStepMonth]);

  const onCalendarNextMonth = useCallback(() => {
    calStepMonth(1);
  }, [calStepMonth]);

  const calendarCells = useMemo(
    () => buildMonthGrid(startOfMonth(calCursor), { weekStartsOn: 0 }),
    [calCursor],
  );

  const calMonthLabel = useMemo(
    () => startOfMonth(calCursor).toLocaleDateString("ko-KR", { year: "numeric", month: "long" }),
    [calCursor],
  );

  const [inlinePickerWithTime, setInlinePickerWithTime] = useState(false);
  const [inlinePickerValue, setInlinePickerValue] = useState<Date | null>(null);
  const [inlinePickerCursor, setInlinePickerCursor] = useState(() => new Date());
  const {
    containerRef: inlinePickerContainerRef,
    gridRef: inlinePickerGridRef,
    timeInputRef: inlinePickerTimeInputRef,
    setCursor: inlinePickerSetCursor,
    refreshPresentation: inlinePickerRefreshPresentation,
  } = useInlineDatePicker({
    withTime: inlinePickerWithTime,
    initialValue: inlinePickerValue ?? undefined,
    onValueChange: setInlinePickerValue,
    onCursorChange: (d) => setInlinePickerCursor(new Date(d)),
  });

  const refreshInlinePickerPresentationRef = useRef(inlinePickerRefreshPresentation);
  refreshInlinePickerPresentationRef.current = inlinePickerRefreshPresentation;

  const onDatePickerDialogOpenChange = useCallback((open: boolean) => {
    if (open) requestAnimationFrame(() => refreshInlinePickerPresentationRef.current());
  }, []);

  const {
    contentRef: datePickerDialogContentRef,
    triggerRef: datePickerFieldRef,
    close: closeDatePickerDialog,
  } = useDialog({
    closeOnEscape: true,
    onOpenChange: onDatePickerDialogOpenChange,
  });

  const datePickerPanelRef = useCallback(
    (el: HTMLElement | null) => {
      datePickerDialogContentRef(el);
      inlinePickerContainerRef(el);
    },
    [datePickerDialogContentRef, inlinePickerContainerRef],
  );

  const datePickerFieldDisplay = useMemo(() => {
    if (!inlinePickerValue) return "";
    return inlinePickerWithTime
      ? inlinePickerValue.toLocaleString("ko-KR")
      : inlinePickerValue.toLocaleDateString("ko-KR");
  }, [inlinePickerValue, inlinePickerWithTime]);

  const inlinePickerCells = useMemo(
    () => buildMonthGrid(startOfMonth(inlinePickerCursor), { weekStartsOn: 0 }),
    [inlinePickerCursor],
  );

  const onInlinePickerYearChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const y = e.target.valueAsNumber;
      if (!Number.isFinite(y)) return;
      inlinePickerSetCursor(
        applyYearMonthPreserveDay(inlinePickerCursor, y, inlinePickerCursor.getMonth() + 1),
      );
    },
    [inlinePickerSetCursor, inlinePickerCursor],
  );

  const onInlinePickerMonthChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const m = e.target.valueAsNumber;
      if (!Number.isFinite(m) || m < 1 || m > 12) return;
      inlinePickerSetCursor(
        applyYearMonthPreserveDay(inlinePickerCursor, inlinePickerCursor.getFullYear(), m),
      );
    },
    [inlinePickerSetCursor, inlinePickerCursor],
  );

  useLayoutEffect(() => {
    inlinePickerRefreshPresentation();
  }, [inlinePickerCells, inlinePickerValue, inlinePickerRefreshPresentation]);

  const [btnState, setBtnState] = useState({
    pressed: false,
    disabled: false,
    loading: false,
  });
  const btnDemoRef = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const el = btnDemoRef.current;
    if (!el) return;
    setButtonState(el, btnState);
  }, [btnState]);

  const [tableModel] = useState(() => createTableModel(TABLE_ROWS, TABLE_COLUMNS));
  const [tablePage, setTablePage] = useState(0);
  const [, bumpTable] = useState(0);
  const bumpTableRefresh = useCallback(() => bumpTable((n) => n + 1), []);

  const tableSorted = tableModel.getSortedRows();
  const tableTotalPages = getTotalPages(tableSorted.length, TABLE_PAGE_SIZE);
  const tableSafePage = clampPage(tablePage, tableTotalPages);
  const tablePageRows = getPageSlice(tableSorted, tableSafePage, TABLE_PAGE_SIZE);
  const tableSort = tableModel.getSort();

  const onTableSortHeader = useCallback(
    (columnId: string) => {
      const cur = tableModel.getSort();
      if (cur.columnId !== columnId) {
        tableModel.setSort(columnId, "asc");
      } else if (cur.direction === "asc") {
        tableModel.setSort(columnId, "desc");
      } else {
        tableModel.setSort(null, null);
      }
      setTablePage(0);
      bumpTableRefresh();
    },
    [tableModel, bumpTableRefresh],
  );

  const [fileInputFiles, setFileInputFiles] = useState<FileEntry[]>([]);
  const [fileInputDragging, setFileInputDragging] = useState(false);
  const { dropzoneRef: fileDropzoneRef, triggerRef: fileTriggerRef, removeFile: fileRemove, clearFiles: fileClear } =
    useFileInput({
      multiple: true,
      accept: "image/*,.pdf",
      maxFileSize: 5 * 1024 * 1024,
      maxFiles: 5,
      preview: true,
      onFilesChange: (f) => setFileInputFiles([...f]),
      onDragStateChange: setFileInputDragging,
      onValidationError: (errors) => {
        const msgs = errors.map((e) => `${e.file.name}: ${e.reason}`);
        alert(`파일 검증 실패:\n${msgs.join("\n")}`);
      },
    });

  const [styleCompare, setStyleCompare] = useState({
    pressed: false,
    disabled: false,
    loading: false,
  });
  const styleRefA = useRef<HTMLButtonElement>(null);
  const styleRefB = useRef<HTMLButtonElement>(null);
  const styleRefC = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const s = styleCompare;
    for (const ref of [styleRefA, styleRefB, styleRefC]) {
      const el = ref.current;
      if (el) setButtonState(el, s);
    }
  }, [styleCompare]);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: "0", maxWidth: 580 }}>
      <h1 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>컴포넌트 데모</h1>
      <p style={{ color: "#444", marginBottom: "1.5rem" }}>
        <code>@headless-ui-toolkit/http</code>, <code>@headless-ui-toolkit/react</code>(
        <code>useTabs</code>, <code>useDialog</code>, <code>useDisclosure</code>, <code>useCalendarMonth</code> 등). Router·Navigation
        전용 페이지는 왼쪽 메뉴에서 이동하세요.
      </p>
      <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "1.5rem", marginTop: "-0.75rem" }}>
        각 <code>&lt;section&gt;</code>은 <strong>서로 독립</strong>된 예제입니다. 한 묶음으로 한꺼번에 테스트할 필요는 없습니다.
      </p>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Tabs</h2>
        <div ref={tabsRootRef}>
          <div role="tablist" aria-orientation="horizontal">
            <button type="button" role="tab" id="demo-tab-0">
              첫째
            </button>
            <button type="button" role="tab" id="demo-tab-1">
              둘째
            </button>
            <button type="button" role="tab" id="demo-tab-2">
              셋째
            </button>
          </div>
          <div role="tabpanel" aria-labelledby="demo-tab-0">
            패널 A — 내용
          </div>
          <div role="tabpanel" aria-labelledby="demo-tab-1">
            패널 B — 내용
          </div>
          <div role="tabpanel" aria-labelledby="demo-tab-2">
            패널 C — 내용
          </div>
        </div>
        <p style={{ fontSize: "0.875rem", marginTop: "0.5rem" }}>{tabLog}</p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Dialog</h2>
        <button type="button" ref={dialogTriggerRef}>
          다이얼로그 열기
        </button>
        <div
          ref={dialogContentRef}
          data-state="closed"
          style={{
            width: "min(420px, 92vw)",
            padding: "1rem",
            border: "1px solid #ccc",
            background: "#fff",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <p>뒤는 기본 딤(백드롭), 포커스는 패널 안에만. Tab / Shift+Tab, 백드롭 클릭, Escape로 닫기.</p>
          <button type="button">안쪽 버튼</button>
          <button type="button" onClick={() => dialogToggle()}>
            닫기
          </button>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Dialog (닫기 검증)</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>validateFormsOnClose</code>: <code>&lt;form&gt;</code>이 있으면 폼 단위로, 없으면 폼 밖{" "}
          <code>input</code>/<code>select</code>/<code>textarea</code>에 대해 HTML5 제약(
          <code>required</code>, <code>type=&quot;email&quot;</code> 등) 검사. 실패 시{" "}
          <code>reportValidity</code>로 첫 오류에 포커스.
          <br />
          <code>onBeforeClose</code>: 위 제약이 모두 통과한 뒤 앱 전용 조건(여기서는 체크박스)을 검사.
          <br />
          <code>close(&#123; force: true &#125;)</code>: 검증을 건너뛰고 닫기(저장 완료 후 등).
        </p>
        <button type="button" ref={validationDialogTriggerRef}>
          검증 다이얼로그 열기
        </button>
        <div
          ref={validationDialogContentRef}
          data-state="closed"
          role="dialog"
          aria-labelledby="validation-dialog-title"
          style={{
            width: "min(420px, 92vw)",
            padding: "1rem",
            border: "1px solid #ccc",
            background: "#fff",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <h3 id="validation-dialog-title" style={{ fontSize: "1rem", margin: "0 0 0.75rem" }}>
            폼마다 다른 규칙 (HTML + 앱 훅)
          </h3>
          <form style={{ marginBottom: "1rem" }}>
            <p style={{ fontSize: "0.8rem", color: "#666", margin: "0 0 0.35rem" }}>폼 A — 이름</p>
            <label style={{ display: "block", marginBottom: "0.35rem" }}>
              이름 (필수){" "}
              <input name="profileName" required autoComplete="name" style={{ width: "100%", maxWidth: 280 }} />
            </label>
          </form>
          <form style={{ marginBottom: "1rem" }}>
            <p style={{ fontSize: "0.8rem", color: "#666", margin: "0 0 0.35rem" }}>폼 B — 연락처</p>
            <label style={{ display: "block", marginBottom: "0.35rem" }}>
              이메일{" "}
              <input
                name="contactEmail"
                type="email"
                required
                placeholder="you@example.com"
                style={{ width: "100%", maxWidth: 280 }}
              />
            </label>
          </form>
          <div style={{ marginBottom: "0.75rem" }}>
            <label style={{ display: "flex", alignItems: "flex-start", gap: "0.5rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                onChange={(e) => {
                  validationAgreeRef.current = e.target.checked;
                  if (e.target.checked) setValidationAgreeError(false);
                }}
              />
              <span style={{ fontSize: "0.875rem" }}>
                위 내용을 확인했습니다 (폼 밖 조건 — <code>onBeforeClose</code>)
              </span>
            </label>
            {validationAgreeError ? (
              <p role="alert" style={{ color: "#c5221f", fontSize: "0.8rem", margin: "0.35rem 0 0 1.5rem" }}>
                확인란을 선택한 뒤 닫을 수 있습니다.
              </p>
            ) : null}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
            <button type="button" onClick={() => toggleValidationDialog()}>
              닫기 시도 (ESC / 백드롭 / 이 버튼)
            </button>
            <button
              type="button"
              onClick={() => closeValidationDialog({ force: true })}
              title="검증 생략 — 서버 저장 성공 후 닫을 때 같은 패턴"
            >
              강제 닫기 (force)
            </button>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Disclosure (createDisclosure)</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useDisclosure</code> — 트리거 클릭으로 패널을 토글한다. <code>aria-expanded</code>·<code>data-state</code>는
          behaviors가 갱신한다.
        </p>
        <button type="button" ref={disclosureTriggerRef}>
          세부 정보
        </button>
        <div
          ref={disclosureContentRef}
          style={{
            marginTop: "0.5rem",
            padding: "0.75rem",
            border: "1px solid #ddd",
            borderRadius: 4,
            fontSize: "0.875rem",
          }}
        >
          <p style={{ margin: 0 }}>디스클로저 패널 본문입니다. 스타일은 제품 CSS에서 입힙니다.</p>
        </div>
        <p style={{ fontSize: "0.875rem", marginTop: "0.5rem" }} aria-live="polite">
          패널: {disclosureOpen ? "열림" : "닫힘"}
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Popover</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>usePopover</code> — <code>placement</code>→패널 <code>data-placement</code>, 배치는 CSS(
          <code>demos.css</code>). Escape·바깥 클릭, 선택적 <code>trapFocus</code>.
        </p>
        <div className="pg-popover-canvas">
          <div className="pg-popover-toolbar">
            <label htmlFor="pg-popover-placement">
              배치
              <select
                id="pg-popover-placement"
                value={popoverPlacement}
                onChange={(e) => setPopoverPlacement(e.target.value as PopoverPlacement)}
              >
                {POPOVER_PLACEMENTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="pg-popover-anchor">
            <button type="button" ref={popoverTriggerRef}>
              팝오버 {popoverOpen ? "닫기" : "열기"}
            </button>
            <div ref={popoverContentRef} className="pg-popover-panel">
              <p style={{ margin: 0 }}>플로팅 패널 본문입니다.</p>
            </div>
          </div>
          <p className="pg-popover-status" aria-live="polite">
            상태: {popoverOpen ? "열림" : "닫힘"}
          </p>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Dropdown menu</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useDropdownMenu</code> — <code>role="menu"</code> / <code>menuitem</code>, roving, Escape.
        </p>
        <button type="button" ref={menuTriggerRef}>
          작업
        </button>
        <div
          ref={menuRef}
          style={{
            marginTop: "0.35rem",
            padding: "0.35rem 0",
            border: "1px solid #ddd",
            borderRadius: 4,
            minWidth: 160,
            fontSize: "0.875rem",
            background: "#fff",
          }}
        >
          <div role="menuitem" tabIndex={-1} style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}>
            복사
          </div>
          <div role="menuitem" tabIndex={-1} style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}>
            붙여넣기
          </div>
          <div role="menuitem" tabIndex={-1} style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}>
            삭제
          </div>
        </div>
        <p style={{ fontSize: "0.875rem", marginTop: "0.5rem" }} aria-live="polite">
          마지막 선택: {menuLog || "—"}
        </p>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Select</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useSelect</code> — 버튼 + <code>listbox</code> / <code>option</code>.
        </p>
        <button type="button" ref={selectTriggerRef} style={{ cursor: "pointer" }}>
          {selectLabel}
        </button>
        <ul
          ref={selectListboxRef}
          role="listbox"
          style={{
            margin: "0.35rem 0 0",
            padding: 0,
            listStyle: "none",
            border: "1px solid #ddd",
            borderRadius: 4,
            maxWidth: 220,
            fontSize: "0.875rem",
            background: "#fff",
          }}
        >
          {SELECT_OPTIONS.map((label) => (
            <li key={label} role="option" style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}>
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Combobox</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useCombobox</code> — ↑↓로 하이라이트, 목록이 열린 채 <code>Enter</code>(또는 Tab)로 확정. 후보가 하나뿐이면 목록을 안 열어도 <code>Enter</code>로 확정. 필터 후 DOM이 바뀌면{" "}
          <code>syncOptions()</code>.
        </p>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }} aria-live="polite">
          목록 열림: <strong>{comboListOpen ? "예" : "아니오"}</strong>
          <span style={{ color: "#666", marginLeft: "0.5rem" }}>
            (후보가 2개 이상이면 닫힌 채 <kbd>Enter</kbd>는 확정하지 않음 — 위 로그 유지)
          </span>
        </p>
        <input
          ref={comboInputRef}
          type="text"
          value={comboQuery}
          onChange={(e) => setComboQuery(e.target.value)}
          aria-label="프레임워크 검색"
          style={{ width: "100%", maxWidth: 280, marginBottom: "0.35rem" }}
        />
        <ul
          ref={comboListboxRef}
          role="listbox"
          style={{
            margin: 0,
            padding: 0,
            listStyle: "none",
            border: "1px solid #ddd",
            borderRadius: 4,
            maxWidth: 280,
            fontSize: "0.875rem",
            background: "#fff",
          }}
        >
          {comboFiltered.map((label) => (
            <li key={label} role="option" style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}>
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Toast</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useToastRegion</code> — 라이브 영역에 메시지를 쌓는다. <code>data-state=&quot;open&quot;</code>는 토스트 루트 노드에 붙는다.{" "}
          <code>politeness: &quot;assertive&quot;</code>는 별도 영역(아래)에서 <code>role=&quot;alert&quot;</code>로 확인한다.
        </p>
        <div
          ref={toastRegionRef}
          style={{ minHeight: 48, border: "1px dashed #ccc", padding: "0.5rem", marginBottom: "0.5rem" }}
        />
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <button type="button" onClick={() => pushToast({ message: "저장되었습니다.", durationMs: 3500 })}>
            토스트 추가 (3.5초)
          </button>
          <button type="button" onClick={() => pushToast({ message: "닫기 전까지 유지", durationMs: 0 })}>
            유지 (자동 제거 없음)
          </button>
        </div>
        <p style={{ fontSize: "0.75rem", color: "#666", marginBottom: "0.35rem" }}>Assertive 라이브 영역</p>
        <div
          ref={toastAssertiveRef}
          style={{ minHeight: 40, border: "1px dashed #c5221f", padding: "0.5rem", marginBottom: "0.5rem", background: "#fff8f7" }}
        />
        <button type="button" onClick={() => pushToastAssertive({ message: "중요 알림 (assertive)", durationMs: 4000 })}>
          Assertive 토스트
        </button>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Accordion</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useAccordion</code> — <code>data-accordion-item</code> / <code>data-accordion-trigger</code> /{" "}
          <code>data-accordion-panel</code> 마크업.
        </p>
        <div ref={accordionRootRef}>
          <div data-accordion-item style={{ borderBottom: "1px solid #eee" }}>
            <button type="button" data-accordion-trigger style={{ width: "100%", textAlign: "left", padding: "0.5rem" }}>
              섹션 A
            </button>
            <div data-accordion-panel style={{ padding: "0.5rem 0.75rem", fontSize: "0.875rem" }}>
              아코디언 패널 A
            </div>
          </div>
          <div data-accordion-item>
            <button type="button" data-accordion-trigger style={{ width: "100%", textAlign: "left", padding: "0.5rem" }}>
              섹션 B
            </button>
            <div data-accordion-panel style={{ padding: "0.5rem 0.75rem", fontSize: "0.875rem" }}>
              아코디언 패널 B
            </div>
          </div>
        </div>
        <h3 style={{ fontSize: "0.9rem", margin: "1rem 0 0.5rem" }}>Accordion — multiple</h3>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }} aria-live="polite">
          열린 섹션 인덱스: <code>{accordionMultiOpenDesc}</code>
        </p>
        <div ref={accordionMultiRootRef}>
          <div data-accordion-item style={{ borderBottom: "1px solid #eee" }}>
            <button type="button" data-accordion-trigger style={{ width: "100%", textAlign: "left", padding: "0.5rem" }}>
              다중 A
            </button>
            <div data-accordion-panel style={{ padding: "0.5rem 0.75rem", fontSize: "0.875rem" }}>
              여러 패널을 동시에 열 수 있습니다.
            </div>
          </div>
          <div data-accordion-item>
            <button type="button" data-accordion-trigger style={{ width: "100%", textAlign: "left", padding: "0.5rem" }}>
              다중 B
            </button>
            <div data-accordion-panel style={{ padding: "0.5rem 0.75rem", fontSize: "0.875rem" }}>
              패널 B
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Tooltip</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useTooltip</code> — 호버·포커스 지연, 패널 <code>data-placement</code> + CSS 배치. 아래 버튼으로 배치만 바꿔{" "}
          <code>setPlacement</code> 계약을 확인할 수 있습니다.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginBottom: "0.5rem" }}>
          <button type="button" onClick={() => setTooltipPlacement("top")}>
            placement: top
          </button>
          <button type="button" onClick={() => setTooltipPlacement("bottom")}>
            placement: bottom
          </button>
        </div>
        <div className="pg-tooltip-demo__anchor">
          <button type="button" ref={tooltipTriggerRef}>
            라벨 (호버/포커스)
          </button>
          <div ref={tooltipContentRef} className="pg-tooltip-demo__panel">
            짧은 설명 텍스트
          </div>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Command palette</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useDialog</code> + <code>useCommandPalette</code>. <kbd>Cmd</kbd>/<kbd>Ctrl</kbd>+<kbd>K</kbd> 또는 아래 버튼으로 열기. 입력이 있을 때{" "}
          <kbd>Esc</kbd>는 먼저 입력만 비운다.
        </p>
        <p style={{ fontSize: "0.875rem", marginBottom: "0.5rem" }} aria-live="polite">
          마지막 실행: {paletteLog || "—"}
        </p>
        <button type="button" style={{ marginBottom: "0.5rem" }} onClick={() => openPaletteDialog()}>
          명령 팔레트 열기
        </button>
        <div
          ref={paletteDialogContentRef}
          role="dialog"
          aria-modal="true"
          aria-label="명령 팔레트"
          data-state="closed"
          style={{
            width: "min(420px, 92vw)",
            padding: "0.75rem",
            borderRadius: 8,
            border: "1px solid #ccc",
            background: "#fff",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            left: "50%",
            top: "12%",
            transform: "translateX(-50%)",
          }}
        >
          <input
            ref={paletteInputRef}
            type="search"
            value={paletteQuery}
            onChange={(e) => setPaletteQuery(e.target.value)}
            placeholder="명령 검색…"
            aria-label="명령 검색"
            style={{ width: "100%", marginBottom: "0.35rem" }}
          />
          <ul
            ref={paletteListboxRef}
            role="listbox"
            style={{
              margin: 0,
              padding: 0,
              listStyle: "none",
              maxHeight: 220,
              overflow: "auto",
              border: "1px solid #ddd",
              borderRadius: 4,
              fontSize: "0.875rem",
            }}
          >
            {paletteFiltered.map((label) => (
              <li key={label} role="option" style={{ padding: "0.35rem 0.75rem", cursor: "pointer" }}>
                {label}
              </li>
            ))}
          </ul>
          <button type="button" style={{ marginTop: "0.5rem" }} onClick={() => closePaletteDialog()}>
            닫기
          </button>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>TreeView</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useTreeView</code> — 세로 roving + <code>aria-expanded</code>가 있는 항목에서 ←/→.
        </p>
        <div ref={treeRootRef} role="tree" style={{ border: "1px solid #ddd", borderRadius: 4, padding: "0.35rem", maxWidth: 280 }}>
          <div role="treeitem" tabIndex={0} aria-expanded={treeExpanded} style={{ padding: "0.25rem 0.5rem" }}>
            프로젝트
          </div>
          {treeExpanded ? (
            <div role="group" style={{ paddingLeft: "1rem" }}>
              <div role="treeitem" tabIndex={-1} style={{ padding: "0.25rem 0.5rem" }}>
                src
              </div>
              <div role="treeitem" tabIndex={-1} style={{ padding: "0.25rem 0.5rem" }}>
                README.md
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Toolbar (ARIA 패턴)</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          이 API는 <strong>앱 상단 고정 바·리본 UI</strong>가 아니라, WAI-ARIA <strong>Toolbar</strong>의{" "}
          <strong>키보드·포커스 규칙</strong>(roving tabindex)만 붙인다. 보이는 막대는 그냥 <code>div</code>/
          <code>header</code>로 만들고 그 안 버튼 묶음에 <code>useToolbar</code>를 연결하면 된다.
        </p>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useToolbar</code> — 툴바는 <strong>탭 순서에 한 칸</strong>만 쓰고, 항목 이동은 <kbd>←</kbd>
          <kbd>→</kbd>·<kbd>Home</kbd>
          <kbd>End</kbd> 또는 <strong>마우스로 다른 버튼을 눌러 포커스</strong>를 옮깁니다(
          <code>createRovingTabIndex</code>의 <code>focusin</code> 동기화).
        </p>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }}>
          가운데 버튼은 <code>disabled</code> — roving 후보에서 제외되어 <kbd>→</kbd>로 건너뜁니다.
        </p>
        <div
          ref={toolbarRootRef}
          aria-label="텍스트 서식"
          style={{
            display: "inline-flex",
            flexWrap: "nowrap",
            gap: 2,
            padding: "4px 6px",
            borderRadius: 6,
            border: "1px solid #dadce0",
            background: "#f8f9fa",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7)",
          }}
        >
          <button type="button" aria-label="굵게" style={{ padding: "0.35rem 0.6rem", fontSize: "0.875rem" }}>
            <strong>B</strong>
          </button>
          <button type="button" disabled aria-label="사용 안 함(데모)" style={{ padding: "0.35rem 0.6rem", fontSize: "0.875rem", opacity: 0.45 }}>
            —
          </button>
          <button type="button" aria-label="기울임" style={{ padding: "0.35rem 0.6rem", fontSize: "0.875rem", fontStyle: "italic" }}>
            I
          </button>
          <button type="button" aria-label="밑줄" style={{ padding: "0.35rem 0.6rem", fontSize: "0.875rem", textDecoration: "underline" }}>
            U
          </button>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Slider (range)</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useRangeSlider</code> — 입력 요소에 <code>data-state</code>가 <code>at-min</code> / <code>at-max</code> / <code>in-range</code>로
          맞춰집니다. 슬라이더를 움직이면 아래 값이 바뀝니다.
        </p>
        <p style={{ fontSize: "0.8rem", marginBottom: "0.5rem" }} aria-live="polite">
          <code>data-state</code>: <strong>{rangeContractState}</strong>
        </p>
        <input
          ref={rangeSliderRef}
          type="range"
          min={0}
          max={100}
          defaultValue={40}
          aria-label="볼륨"
          onInput={(e) => setRangeContractState(e.currentTarget.getAttribute("data-state") ?? "")}
        />
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>NumberInput</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>useNumberInput</code> — <kbd>↑</kbd>
          <kbd>↓</kbd> 스텝, <kbd>PgUp</kbd>
          <kbd>PgDn</kbd>은 스텝×10, <kbd>Home</kbd>
          <kbd>End</kbd>는 min/max(0~100)로 이동합니다.
        </p>
        <p style={{ fontSize: "0.8rem", marginBottom: "0.5rem" }} aria-live="polite">
          현재 값: <strong>{numberDemoValue}</strong>
        </p>
        <input
          ref={numberInputRef}
          type="number"
          min={0}
          max={100}
          step={1}
          defaultValue={10}
          aria-label="수량"
          onInput={(e) => setNumberDemoValue(e.currentTarget.value)}
        />
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Form primitives (core)</h2>
        <p style={{ fontSize: "0.85rem", color: "#444", lineHeight: 1.5, marginBottom: "0.75rem" }}>
          <code>createFormFieldIds</code>, <code>setAriaDescribedBy</code>, <code>setFieldInvalid</code> — HTML5{" "}
          <code>reportValidity</code>와 함께 쓸 수 있습니다.
        </p>
        <label
          id={DEMO_FIELD_IDS.labelId}
          htmlFor={DEMO_FIELD_IDS.controlId}
          style={{ display: "block", marginBottom: "0.35rem" }}
        >
          닉네임
        </label>
        <input
          ref={fieldDemoInputRef}
          id={DEMO_FIELD_IDS.controlId}
          type="text"
          autoComplete="nickname"
          style={{ width: "100%", maxWidth: 280 }}
        />
        <p id={DEMO_FIELD_IDS.descriptionId} style={{ fontSize: "0.8rem", color: "#666", margin: "0.35rem 0 0" }}>
          공개 프로필에 표시됩니다.
        </p>
        <p
          id={DEMO_FIELD_IDS.errorId}
          role="alert"
          style={{
            display: fieldDemoError ? "block" : "none",
            color: "#c5221f",
            fontSize: "0.8rem",
            margin: "0.35rem 0 0",
          }}
        >
          한 글자 이상 입력하세요.
        </p>
        <button type="button" style={{ marginTop: "0.5rem" }} onClick={() => setFieldDemoError((e) => !e)}>
          오류 토글 (데모)
        </button>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Switch</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <button type="button" ref={switchRef}>
            알림
          </button>
          <span
            style={{ fontSize: "0.875rem", fontFamily: "ui-monospace, monospace" }}
            aria-live="polite"
          >
            상태: <strong>{switchOn ? "On" : "Off"}</strong>
            <span style={{ color: "#666", marginLeft: "0.5rem" }}>
              (aria-checked={String(switchOn)})
            </span>
          </span>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Calendar</h2>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }}>
          <strong>옵션1</strong> (현재 예제): 이전/다음 달 버튼만으로 월 이동.{" "}
          <code>useCalendarMonth</code> + <code>buildMonthGrid</code>. 날짜 셀 클릭 또는 그리드 포커스 후 키보드(화살표,
          Shift+화살표, Home·End, PgUp·PgDn). 커서:{" "}
          <code>{calCursor.toLocaleDateString()}</code>
        </p>
        <div style={{ maxWidth: 320 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              marginBottom: 8,
              fontSize: "0.9rem",
              fontWeight: 600,
            }}
          >
            <button type="button" aria-label="이전 달" onClick={onCalendarPrevMonth}>
              ‹
            </button>
            <span aria-live="polite">{calMonthLabel}</span>
            <button type="button" aria-label="다음 달" onClick={onCalendarNextMonth}>
              ›
            </button>
          </div>
          <div
            ref={calGridRef}
            role="grid"
            tabIndex={0}
            aria-label="달력"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(2rem, 1fr))",
              gap: 4,
              padding: 8,
              outline: "1px dashed #ccc",
            }}
          >
          {calendarCells.map((cell, i) => (
            <div
              key={i}
              role="gridcell"
              tabIndex={-1}
              onClick={() => onCalendarCellClick(cell)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onCalendarCellClick(cell);
                }
              }}
              style={{
                textAlign: "center",
                fontSize: "0.8rem",
                opacity: cell.inCurrentMonth ? 1 : 0.35,
                fontWeight: isSameDay(cell.date, calCursor) ? 700 : 400,
                background: isSameDay(cell.date, calCursor) ? "#eee" : "transparent",
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              {cell.date.getDate()}
            </div>
          ))}
          </div>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Datepicker (dialog)</h2>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }}>
          일반 <strong>Calendar</strong>와 구분: 필드 클릭 시 <code>useDialog</code> 패널이 열리고, 그 안에서{" "}
          <code>useInlineDatePicker</code>로 날짜·선택적 시간을 고른다. 닫기는 백드롭·Escape·아래 버튼.{" "}
          <strong>옵션2</strong> (현재 예제): 연·월은 라이브러리가 UI를 강제하지 않으며, 여기서는{" "}
          <code>setCursor</code>에 연결한 <code>type=&quot;number&quot;</code> 입력으로 이동한다(셀렉트 등 다른 방식도 동일).
        </p>
        <label style={{ display: "block", marginBottom: "0.75rem", fontSize: "0.875rem" }}>
          예약일
          <input
            ref={datePickerFieldRef}
            type="text"
            readOnly
            value={datePickerFieldDisplay}
            placeholder="날짜를 선택하세요"
            aria-haspopup="dialog"
            aria-labelledby="pg-datepicker-dialog-title"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") e.preventDefault();
            }}
            style={{
              display: "block",
              marginTop: 6,
              width: "100%",
              maxWidth: 280,
              padding: "0.4rem 0.5rem",
              cursor: "pointer",
              background: "#fafafa",
            }}
          />
        </label>
        <div
          ref={datePickerPanelRef}
          data-state="closed"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pg-datepicker-dialog-title"
          style={{
            width: "min(380px, 92vw)",
            padding: "1rem",
            border: "1px solid #ccc",
            background: "#fff",
            boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            maxWidth: 380,
          }}
        >
          <h3 id="pg-datepicker-dialog-title" style={{ fontSize: "1rem", margin: "0 0 0.75rem" }}>
            날짜 선택
          </h3>
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "0.75rem", fontSize: "0.85rem" }}>
            <input
              type="checkbox"
              checked={inlinePickerWithTime}
              onChange={() => setInlinePickerWithTime((v) => !v)}
            />
            시간 포함 (type=&quot;time&quot;)
          </label>
          {inlinePickerWithTime ? (
            <div style={{ marginBottom: "0.5rem" }}>
              <label style={{ fontSize: "0.8rem", marginRight: 8 }} htmlFor="pg-inline-dp-time">
                시각
              </label>
              <input id="pg-inline-dp-time" ref={inlinePickerTimeInputRef} type="time" />
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.75rem",
              marginBottom: 8,
              fontSize: "0.85rem",
            }}
          >
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              연도
              <input
                type="number"
                aria-label="달력 연도"
                min={1900}
                max={2100}
                value={inlinePickerCursor.getFullYear()}
                onChange={onInlinePickerYearChange}
                style={{ width: "5.5rem", padding: "0.25rem 0.35rem" }}
              />
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 6 }}>
              월
              <input
                type="number"
                aria-label="달력 월"
                min={1}
                max={12}
                value={inlinePickerCursor.getMonth() + 1}
                onChange={onInlinePickerMonthChange}
                style={{ width: "3.5rem", padding: "0.25rem 0.35rem" }}
              />
            </label>
          </div>
          <div
            ref={inlinePickerGridRef}
            role="grid"
            tabIndex={0}
            aria-label="달력 그리드"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, minmax(2rem, 1fr))",
              gap: 4,
              padding: 8,
              outline: "1px dashed #ccc",
            }}
          >
            {inlinePickerCells.map((cell, i) => (
              <div
                key={i}
                role="gridcell"
                tabIndex={-1}
                data-datepicker-day={formatLocalDateKey(cell.date)}
                style={{
                  textAlign: "center",
                  fontSize: "0.8rem",
                  opacity: cell.inCurrentMonth ? 1 : 0.35,
                  fontWeight: isSameDay(cell.date, inlinePickerCursor) ? 700 : 400,
                  background:
                    inlinePickerValue && isSameDay(cell.date, inlinePickerValue)
                      ? "#bbdefb"
                      : isSameDay(cell.date, inlinePickerCursor)
                        ? "#eee"
                        : "transparent",
                  cursor: "pointer",
                  userSelect: "none",
                }}
              >
                {cell.date.getDate()}
              </div>
            ))}
          </div>
          <button type="button" style={{ marginTop: "0.75rem" }} onClick={() => closeDatePickerDialog()}>
            닫기
          </button>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Table (createTableModel)</h2>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }}>
          <code>@headless-ui-toolkit/data</code> 헤드리스 정렬 모델 + <code>getPageSlice</code> 페이징. 헤더 클릭: 오름 → 내림 →
          정렬 해제.
        </p>
        <table className="pg-data-table">
          <thead>
            <tr>
              <th scope="col" aria-sort={tableSort.columnId === "name" ? (tableSort.direction === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="pg-data-table__sort-btn" onClick={() => onTableSortHeader("name")}>
                  이름
                </button>
              </th>
              <th scope="col" aria-sort={tableSort.columnId === "dept" ? (tableSort.direction === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="pg-data-table__sort-btn" onClick={() => onTableSortHeader("dept")}>
                  팀
                </button>
              </th>
              <th scope="col" aria-sort={tableSort.columnId === "score" ? (tableSort.direction === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="pg-data-table__sort-btn" onClick={() => onTableSortHeader("score")}>
                  점수
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {tablePageRows.map((row) => (
              <tr key={row.id}>
                <td>{row.name}</td>
                <td>{row.dept}</td>
                <td>{row.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="pg-data-table__pager">
          <button
            type="button"
            disabled={tableTotalPages === 0 || tableSafePage <= 0}
            onClick={() => setTablePage((p) => clampPage(p - 1, tableTotalPages))}
          >
            이전
          </button>
          <span>
            {tableTotalPages === 0 ? "0" : tableSafePage + 1} / {tableTotalPages} 페이지 (행 {tableSorted.length}개)
          </span>
          <button
            type="button"
            disabled={tableTotalPages === 0 || tableSafePage >= tableTotalPages - 1}
            onClick={() => setTablePage((p) => clampPage(p + 1, tableTotalPages))}
          >
            다음
          </button>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>HTTP (createHttpClient)</h2>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }}>
          <code>baseUrl</code> + <code>GET /posts/1</code> (JSONPlaceholder). 네트워크 필요.
        </p>
        <button type="button" disabled={httpLoading} onClick={fetchHttpDemo}>
          {httpLoading ? "요청 중…" : "GET posts/1"}
        </button>
        {httpErr ? (
          <p role="alert" style={{ color: "#c5221f", fontSize: "0.8rem", marginTop: "0.5rem" }}>
            {httpErr}
          </p>
        ) : null}
        {httpJson ? (
          <pre
            style={{
              marginTop: "0.5rem",
              padding: "0.5rem",
              fontSize: "0.75rem",
              background: "#f5f5f5",
              overflow: "auto",
              maxHeight: "12rem",
            }}
          >
            {httpJson}
          </pre>
        ) : null}
      </section>

      <section className="playground-button-demo">
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>Button (setButtonState)</h2>
        <p style={{ fontSize: "0.8rem", color: "#555", marginBottom: "0.5rem" }}>
          아래 스타일은 플레이그라운드용입니다. DOM에는 <code>data-state</code>·<code>data-loading</code>·
          <code>disabled</code> 등이 붙습니다.
        </p>
        <button ref={btnDemoRef} type="button" className="playground-button-demo__target">
          토글 버튼
        </button>
        <p
          style={{
            fontSize: "0.75rem",
            fontFamily: "ui-monospace, monospace",
            marginTop: 8,
            color: "#333",
          }}
          aria-live="polite"
        >
          상태: pressed={String(btnState.pressed)}, loading={String(btnState.loading)}, disabled=
          {String(btnState.disabled)}
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
          <button
            type="button"
            onClick={() => setBtnState((s) => ({ ...s, pressed: !s.pressed }))}
          >
            pressed
          </button>
          <button
            type="button"
            onClick={() => setBtnState((s) => ({ ...s, disabled: !s.disabled }))}
          >
            disabled
          </button>
          <button
            type="button"
            onClick={() => setBtnState((s) => ({ ...s, loading: !s.loading }))}
          >
            loading
          </button>
        </div>
      </section>

      <section className="pg-style-guide" style={{ marginTop: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>CSS는 어떻게 입히나요?</h2>
        <p className="pg-style-guide__lead">
          라이브러리는 <strong>스타일 파일을 넣지 않습니다</strong>. 대신 제품 CSS에서{" "}
          <code>data-state</code>, <code>data-loading</code>, <code>disabled</code> 등을
          선택해 디자인을 입히면 됩니다. 아래는 <strong>같은 setButtonState</strong>에 서로 다른 클래스를
          붙인 예입니다 — 상태를 바꾸면 세 변형이 함께 바뀝니다.
        </p>

        <table className="pg-style-table">
          <thead>
            <tr>
              <th>DOM / 속성</th>
              <th>용도 (스타일 계약)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <code>data-state=&quot;on&quot; | &quot;off&quot;</code>
              </td>
              <td>토글·pressed 시각</td>
            </tr>
            <tr>
              <td>
                <code>data-loading</code> / <code>aria-busy</code>
              </td>
              <td>로딩 표시</td>
            </tr>
            <tr>
              <td>
                <code>disabled</code> / <code>data-disabled</code>
              </td>
              <td>비활성</td>
            </tr>
          </tbody>
        </table>

        <pre className="pg-code-block">{`/* 제품 CSS 예시 */
.my-button[data-state="on"] {
  background: var(--brand);
}
.my-button[data-loading] {
  opacity: 0.7;
}`}</pre>

        <p className="pg-style-guide__lead" style={{ marginBottom: "0.5rem" }}>
          <span className="pg-style-guide__controls-label">공통 상태 (세 버튼 동일):</span>
        </p>
        <div className="pg-style-guide__controls">
          <button
            type="button"
            onClick={() => setStyleCompare((s) => ({ ...s, pressed: !s.pressed }))}
          >
            pressed
          </button>
          <button
            type="button"
            onClick={() => setStyleCompare((s) => ({ ...s, disabled: !s.disabled }))}
          >
            disabled
          </button>
          <button
            type="button"
            onClick={() => setStyleCompare((s) => ({ ...s, loading: !s.loading }))}
          >
            loading
          </button>
        </div>
        <p className="pg-style-guide__log" aria-live="polite">
          DOM: pressed={String(styleCompare.pressed)}, loading={String(styleCompare.loading)},
          disabled={String(styleCompare.disabled)}
        </p>

        <div className="pg-compare-grid">
          <div className="pg-compare-card">
            <h3>변형 A · 캡슐</h3>
            <p>
              <code>.pg-variant-pill</code> — 둥근 테두리, on일 때 파란 배경
            </p>
            <div className="pg-compare-btn-wrap">
              <button ref={styleRefA} type="button" className="pg-variant-pill">
                Pill
              </button>
            </div>
          </div>
          <div className="pg-compare-card">
            <h3>변형 B · 고스트</h3>
            <p>
              <code>.pg-variant-ghost</code> — 배경 없음, on일 때 굵게
            </p>
            <div className="pg-compare-btn-wrap">
              <button ref={styleRefB} type="button" className="pg-variant-ghost">
                Ghost
              </button>
            </div>
          </div>
          <div className="pg-compare-card">
            <h3>변형 C · 아웃라인</h3>
            <p>
              <code>.pg-variant-outline</code> — 점선 → on에서 실선 + 붉은 톤
            </p>
            <div className="pg-compare-btn-wrap">
              <button ref={styleRefC} type="button" className="pg-variant-outline">
                Outline
              </button>
            </div>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>File Input</h2>
        <p style={{ fontSize: "0.85rem", color: "#666", marginBottom: "0.5rem" }}>
          드래그앤드롭 + 버튼 클릭. <code>preview: true</code>, <code>accept: image/*,.pdf</code>,
          최대 5MB, 5개.
        </p>
        <div
          ref={fileDropzoneRef}
          style={{
            border: fileInputDragging ? "2px solid #3b82f6" : "2px dashed #ccc",
            borderRadius: 8,
            padding: "2rem 1rem",
            textAlign: "center",
            background: fileInputDragging ? "#eff6ff" : "#fafafa",
            transition: "border-color 0.15s, background 0.15s",
            marginBottom: "0.75rem",
          }}
        >
          <p style={{ margin: 0, color: "#888" }}>파일을 여기에 드래그하거나</p>
          <button
            ref={fileTriggerRef}
            type="button"
            style={{ marginTop: "0.5rem", padding: "0.35rem 1rem", cursor: "pointer" }}
          >
            파일 선택
          </button>
        </div>
        {fileInputFiles.length > 0 && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.85rem", color: "#555" }}>{fileInputFiles.length}개 파일</span>
              <button type="button" onClick={() => fileClear()} style={{ fontSize: "0.8rem", cursor: "pointer" }}>
                전체 삭제
              </button>
            </div>
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {fileInputFiles.map((entry) => (
                <li
                  key={entry.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    padding: "0.35rem 0",
                    borderBottom: "1px solid #eee",
                    fontSize: "0.85rem",
                  }}
                >
                  {entry.previewUrl && (
                    <img
                      src={entry.previewUrl}
                      alt=""
                      style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 4, flexShrink: 0 }}
                    />
                  )}
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {entry.file.name}
                  </span>
                  <span style={{ color: "#999", fontSize: "0.75rem", flexShrink: 0 }}>
                    {(entry.file.size / 1024).toFixed(1)} KB
                  </span>
                  <button
                    type="button"
                    onClick={() => fileRemove(entry.id)}
                    style={{ cursor: "pointer", fontSize: "0.75rem", color: "#e11d48" }}
                  >
                    삭제
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
