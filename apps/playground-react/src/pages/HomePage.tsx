export function HomePage() {
  return (
    <div>
      <h1 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>headless-ui-toolkit playground (React)</h1>
      <p style={{ color: "#444", marginBottom: "1rem", lineHeight: 1.6 }}>
        왼쪽 트리는 <code>@headless-ui-toolkit/navigation</code>의 <code>createNavigation</code> +{" "}
        <code>@headless-ui-toolkit/router</code>의 <code>createRouter</code>를 연결한 예입니다. 활성 항목·펼침 상태는
        현재 URL과 동기화됩니다.
      </p>
      <p style={{ fontSize: "0.9rem", color: "#555" }}>
        <strong>컴포넌트 데모</strong>에서 Tabs·Dialog·Combobox 등 헤드리스 동작을 확인할 수 있습니다.
      </p>
    </div>
  );
}
