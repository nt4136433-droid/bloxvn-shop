"use client";
import type { ReactNode } from "react";

// Only use rows already authorized and filtered server-side for this session.
// Never pass a component with its own fake or cached orders into renderRows.
type State<Row> =
  | { kind: "guest" | "loading" | "error" }
  | { kind: "ready"; rows: readonly Row[] };

export default function OrderResults<Row>({
  state, renderRows, onRetry
}: {
  state: State<Row>;
  renderRows: (rows: readonly Row[]) => ReactNode;
  onRetry: () => void;
}) {
  if (state.kind === "ready" && state.rows.length > 0)
    return <>{renderRows(state.rows)}</>;
  return <section aria-label="Tra cứu đơn hàng" style={{
      background: "#24131b", border: "1px solid #5e3938", borderRadius: 16,
      padding: "28px 20px", textAlign: "center", color: "#fff2dc", margin: "20px auto",
      maxWidth: 620
    }}>
    {state.kind === "guest" ? <>
      <h2>Đăng nhập để xem đơn của bạn</h2>
      <a href="/dang-nhap" style={{color:"#ffd37e",display:"inline-block",padding:"14px"}}>Đăng nhập</a>
    </> : state.kind === "loading" ? <p role="status">Đang tải đơn hàng…</p>
    : state.kind === "error" ? <>
      <p role="alert">Không tải được lịch sử đơn hàng.</p>
      <button type="button" onClick={onRetry} style={{color:"#ffd37e",padding:"14px"}}>Thử lại</button>
    </> : <p role="status">Chưa có đơn hàng phù hợp.</p>}
  </section>;
}
