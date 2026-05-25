import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";

const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#f472b6";

const ABI = [
  { name: "propose", type: "function", stateMutability: "nonpayable", inputs: [{ name: "title", type: "string" }, { name: "description", type: "string" }, { name: "category", type: "string" }, { name: "durationDays", type: "uint256" }], outputs: [{ type: "uint256" }] },
  { name: "vote", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }, { name: "yes", type: "bool" }], outputs: [] },
  { name: "getProposal", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ type: "tuple", components: [{ name: "author", type: "address" }, { name: "title", type: "string" }, { name: "description", type: "string" }, { name: "category", type: "string" }, { name: "yesVotes", type: "uint256" }, { name: "noVotes", type: "uint256" }, { name: "deadline", type: "uint256" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "getRecent", type: "function", stateMutability: "view", inputs: [{ name: "count", type: "uint256" }], outputs: [{ type: "tuple[]", components: [{ name: "author", type: "address" }, { name: "title", type: "string" }, { name: "description", type: "string" }, { name: "category", type: "string" }, { name: "yesVotes", type: "uint256" }, { name: "noVotes", type: "uint256" }, { name: "deadline", type: "uint256" }, { name: "createdAt", type: "uint256" }] }] },
  { name: "getMyProposals", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256[]" }] },
  { name: "hasVoted", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }, { name: "addr", type: "address" }], outputs: [{ type: "bool" }] },
  { name: "totalProposals", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#080b14", color: "#e2e8f0", fontFamily: "Inter,sans-serif", padding: "24px" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 700, color: ACCENT },
  tabs: { display: "flex", gap: 8, marginBottom: 24 },
  tab: (a: boolean) => ({ padding: "8px 20px", borderRadius: 8, border: "none", cursor: "pointer", background: a ? ACCENT : "#1e2533", color: a ? "#000" : "#94a3b8", fontWeight: 600 }),
  card: { background: "#111827", borderRadius: 12, padding: 20, marginBottom: 16, border: "1px solid #1e2533" },
  label: { display: "block", fontSize: 13, color: "#94a3b8", marginBottom: 6 },
  input: { width: "100%", background: "#1e2533", border: "1px solid #374151", borderRadius: 8, padding: "10px 14px", color: "#e2e8f0", fontSize: 14, boxSizing: "border-box" as const, marginBottom: 14 },
  btn: { background: ACCENT, color: "#000", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer", fontSize: 14, marginRight: 8 },
};

type Proposal = { author: string; title: string; description: string; category: string; yesVotes: bigint; noVotes: bigint; deadline: bigint };

function ProposalCard({ proposal, idx }: { proposal: Proposal; idx: number }) {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading } = useWaitForTransactionReceipt({ hash });
  const { data: voted } = useReadContract({ address: ADDR, abi: ABI, functionName: "hasVoted", args: [BigInt(idx), address ?? "0x0000000000000000000000000000000000000000"] });
  const total = Number(proposal.yesVotes) + Number(proposal.noVotes);
  const yesPct = total > 0 ? Math.round(Number(proposal.yesVotes) * 100 / total) : 0;
  const active = Date.now() / 1000 < Number(proposal.deadline);
  return (
    <div style={s.card}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontWeight: 700 }}>{proposal.title}</span>
        <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 12, background: active ? "#065f46" : "#1e2533", color: active ? "#34d399" : "#94a3b8" }}>{proposal.category}</span>
      </div>
      <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12 }}>{proposal.description}</div>
      <div style={{ display: "flex", gap: 12, fontSize: 13, marginBottom: 10 }}>
        <span style={{ color: "#4ade80" }}>✓ {proposal.yesVotes.toString()} yes</span>
        <span style={{ color: "#fb7185" }}>✗ {proposal.noVotes.toString()} no</span>
        <span style={{ color: "#64748b" }}>{yesPct}% approval</span>
      </div>
      <div style={{ height: 6, borderRadius: 3, background: "#1e2533", overflow: "hidden", marginBottom: 12 }}>
        <div style={{ height: "100%", width: `${yesPct}%`, background: ACCENT }} />
      </div>
      {active && !voted && (
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...s.btn, opacity: isPending || isLoading ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "vote", args: [BigInt(idx), true] })} disabled={isPending || isLoading}>Vote Yes</button>
          <button style={{ ...s.btn, background: "#1e2533", color: "#e2e8f0", opacity: isPending || isLoading ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "vote", args: [BigInt(idx), false] })} disabled={isPending || isLoading}>Vote No</button>
        </div>
      )}
      {voted && <div style={{ fontSize: 13, color: "#64748b" }}>✓ You voted</div>}
      {!active && <div style={{ fontSize: 13, color: "#64748b" }}>Voting ended</div>}
    </div>
  );
}

export default function App() {
  const { isConnected } = useAccount();
  const [tab, setTab] = useState<"feed" | "propose">("feed");
  const [form, setForm] = useState({ title: "", description: "", category: "General", days: "7" });
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: confirming } = useWaitForTransactionReceipt({ hash });
  const { data: proposals } = useReadContract({ address: ADDR, abi: ABI, functionName: "getRecent", args: [20n] });
  const { data: total } = useReadContract({ address: ADDR, abi: ABI, functionName: "totalProposals" });

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div>
          <div style={s.title}>🗳 VoteWall</div>
          <div style={{ fontSize: 13, color: "#64748b" }}>Community proposals & voting • {total?.toString() ?? 0} proposals</div>
        </div>
        <ConnectButton />
      </div>
      {!isConnected ? <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>Connect wallet to vote and propose</div> : (
        <>
          <div style={s.tabs}>
            <button style={s.tab(tab === "feed")} onClick={() => setTab("feed")}>Feed</button>
            <button style={s.tab(tab === "propose")} onClick={() => setTab("propose")}>New Proposal</button>
          </div>
          {tab === "feed" && (
            <div>
              {(proposals as Proposal[])?.length ? (proposals as Proposal[]).map((p, i) => <ProposalCard key={i} proposal={p} idx={Number(total ?? 0) - 1 - i} />) : <div style={{ color: "#64748b", padding: 20 }}>No proposals yet</div>}
            </div>
          )}
          {tab === "propose" && (
            <div style={s.card}>
              <label style={s.label}>Title</label>
              <input style={s.input} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Proposal title..." />
              <label style={s.label}>Description</label>
              <textarea style={{ ...s.input, minHeight: 80, resize: "vertical" as const }} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your proposal..." />
              <label style={s.label}>Category</label>
              <select style={s.input} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                {["General", "Governance", "Technical", "Community", "Finance"].map(c => <option key={c}>{c}</option>)}
              </select>
              <label style={s.label}>Voting Duration (days)</label>
              <input type="number" style={s.input} value={form.days} onChange={e => setForm({ ...form, days: e.target.value })} />
              <button style={{ ...s.btn, opacity: (isPending || confirming) ? 0.6 : 1 }} onClick={() => writeContract({ address: ADDR, abi: ABI, functionName: "propose", args: [form.title, form.description, form.category, BigInt(form.days || "7")] })} disabled={isPending || confirming}>
                {isPending || confirming ? "Submitting..." : "Submit Proposal"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
