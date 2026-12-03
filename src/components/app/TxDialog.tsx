"use client";

import { AlertTriangle, Check, ShieldCheck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Dialog, Spinner } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { DemoTag } from "@/components/ui/Status";
import { cn } from "@/lib/cn";

type Step = "review" | "approve" | "processing" | "success" | "error";

export interface TxDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Summary rows shown on the review step. */
  rows: [string, React.ReactNode][];
  note?: React.ReactNode;
  confirmLabel: string;
  /** Applies the demo state change. Throw to show the error state. */
  onConfirm: () => void | Promise<void>;
  successTitle: string;
  successBody?: React.ReactNode;
  successActions?: React.ReactNode;
}

/**
 * Transaction flow for demonstration mode. It walks through review, wallet
 * approval and confirmation, but nothing is signed or broadcast: the success
 * state says so explicitly and never shows a signature or explorer link.
 */
export function TxDialog(props: TxDialogProps) {
  const { open, onClose, title, rows, note, confirmLabel, onConfirm, successTitle, successBody, successActions } = props;
  const [step, setStep] = useState<Step>("review");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStep("review");
      setError(null);
    }
  }, [open]);

  const approve = useCallback(async () => {
    setStep("processing");
    await new Promise((r) => setTimeout(r, 1100));
    try {
      await onConfirm();
      setStep("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setStep("error");
    }
  }, [onConfirm]);

  const reject = () => {
    setError("You rejected the request in your wallet. Nothing was recorded.");
    setStep("error");
  };

  const busy = step === "processing";

  return (
    <Dialog open={open} onClose={onClose} title={title} dismissable={!busy}>
      <Stepper step={step} />

      {step === "review" && (
        <div className="px-5 pb-5">
          <dl className="divide-y divide-line border-y border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-3 text-[13.5px]">
                <dt className="text-muted">{k}</dt>
                <dd className="num text-right">{v}</dd>
              </div>
            ))}
          </dl>
          {note && <div className="mt-4 text-[12.5px] leading-relaxed text-muted">{note}</div>}
          <div className="mt-5 flex gap-3">
            <Button variant="secondary" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button onClick={() => setStep("approve")} className="flex-1" data-autofocus>
              {confirmLabel}
            </Button>
          </div>
        </div>
      )}

      {step === "approve" && (
        <div className="px-5 pb-5">
          <div className="rounded-[10px] border border-line bg-bg p-4">
            <div className="flex items-center justify-between">
              <span className="text-[13.5px]">Demo wallet request</span>
              <DemoTag>Simulated</DemoTag>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed text-muted">
              In production your wallet would open here to sign. In demonstration mode nothing is signed or sent to Solana. Choose how the simulated wallet
              responds.
            </p>
            <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-faint">
              <ShieldCheck className="mt-[1px] h-3.5 w-3.5 shrink-0 text-accent" />
              Reserve will never ask for your seed phrase or private key.
            </p>
          </div>
          <div className="mt-5 flex gap-3">
            <Button variant="secondary" onClick={reject} className="flex-1">
              Reject
            </Button>
            <Button onClick={approve} className="flex-1" data-autofocus>
              Approve (demo)
            </Button>
          </div>
        </div>
      )}

      {step === "processing" && (
        <div className="flex flex-col items-center px-5 pb-10 pt-6 text-center" aria-live="polite">
          <Spinner className="h-6 w-6 text-accent" />
          <p className="mt-4 text-[14px]">Recording in demo state…</p>
          <p className="mt-1 text-[12.5px] text-muted">No network request is made.</p>
        </div>
      )}

      {step === "success" && (
        <div className="px-5 pb-5 pt-2 text-center" aria-live="polite">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-accent/40 text-accent">
            <Check className="h-5 w-5" />
          </span>
          <p className="mt-4 text-[15px] font-medium">{successTitle}</p>
          <div className="mx-auto mt-2 max-w-[22rem] text-[13px] leading-relaxed text-muted">{successBody}</div>
          <p className="mx-auto mt-4 max-w-[22rem] rounded-[7px] border border-line bg-bg px-3 py-2 text-[11.5px] leading-relaxed text-faint">
            Demonstration only. No transaction was submitted to Solana and no funds moved.
          </p>
          <div className="mt-5 flex gap-3">{successActions ?? <Button className="flex-1" onClick={onClose}>Done</Button>}</div>
        </div>
      )}

      {step === "error" && (
        <div className="px-5 pb-5 pt-2 text-center" role="alert">
          <span className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-danger/40 text-danger">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <p className="mt-4 text-[15px] font-medium">Not completed</p>
          <p className="mx-auto mt-2 max-w-[22rem] text-[13px] leading-relaxed text-muted">{error}</p>
          <div className="mt-5 flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={onClose}>
              Close
            </Button>
            <Button className="flex-1" onClick={() => setStep("review")}>
              Try again
            </Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

const steps: { key: Step[]; label: string }[] = [
  { key: ["review"], label: "Review" },
  { key: ["approve"], label: "Approve" },
  { key: ["processing", "success", "error"], label: "Confirm" },
];

function Stepper({ step }: { step: Step }) {
  const idx = steps.findIndex((s) => s.key.includes(step));
  return (
    <ol className="flex items-center gap-2 px-5 py-4" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s.label} className="flex flex-1 items-center gap-2">
          <span
            className={cn(
              "num flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
              i < idx || step === "success" ? "border-accent bg-accent text-bg" : i === idx ? (step === "error" ? "border-danger text-danger" : "border-fg text-fg") : "border-line text-faint",
            )}
            aria-current={i === idx ? "step" : undefined}
          >
            {i < idx || step === "success" ? <Check className="h-3 w-3" /> : i + 1}
          </span>
          <span className={cn("text-[12px]", i <= idx ? "text-fg" : "text-faint")}>{s.label}</span>
          {i < steps.length - 1 && <span className="h-px flex-1 bg-line" />}
        </li>
      ))}
    </ol>
  );
}
