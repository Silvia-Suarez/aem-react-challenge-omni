import Link from "next/link";

export default function HomePage() {
  return (
    <main style={{ padding: 24, fontFamily: "sans-serif" }}>
      <h1>AEM React Challenge — Scaffold</h1>
      <p>
        Build the &quot;Recent Orders &amp; Reorder&quot; widget on the{" "}
        <Link href="/account">/account</Link> page. See <code>TASK.md</code>{" "}
        for the full brief.
      </p>
    </main>
  );
}
