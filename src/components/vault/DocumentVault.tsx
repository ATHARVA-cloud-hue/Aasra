"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/lib/auth";
import { deriveKey, fromBase64, makeVerifier, open, randomBytes, seal, toBase64, verifierMatches } from "@/lib/vault/crypto";
import {
  deleteDoc,
  getDoc,
  getMeta,
  listDocs,
  newId,
  putDoc,
  putMeta,
  type VaultDocMeta,
} from "@/lib/vault/store";

/*
  THE DOCUMENT VAULT.

  A family keeps a death certificate, a passbook, a policy, somewhere
  they can find it again, encrypted so that only their passphrase can
  open it. Everything cryptographic happens on this device: the files
  are sealed in the browser and only the sealed bytes are ever stored.

  Four screens, decided by `phase`:
    loading  waiting to see whether a vault already exists on this device
    create   no vault yet, so set the passphrase that will guard it
    unlock   a vault exists, so ask for the passphrase to open it
    open     unlocked: add, download and remove documents, then lock

  The key lives in React state only while the vault is open. Locking,
  or leaving the page, drops it, and nothing can be read again until the
  passphrase is typed afresh.
*/

const MIN_PASSPHRASE = 8;
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB per file, plenty for a scan

type Phase = "loading" | "create" | "unlock" | "open";

export function DocumentVault() {
  const t = useTranslations("vault");
  const auth = useAuth();

  // The vault is tied to the account when there is one, and to this
  // device otherwise, so two people never share one vault.
  const ns = auth.status === "signed-in" && !auth.user.isAnonymous ? auth.user.id : "local";
  const isLocal = ns === "local";

  const [phase, setPhase] = useState<Phase>("loading");
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [docs, setDocs] = useState<VaultDocMeta[]>([]);

  const [passphrase, setPassphrase] = useState("");
  const [confirm, setConfirm] = useState("");
  const [reveal, setReveal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement>(null);

  // Decide which screen to show once we know who is signed in.
  useEffect(() => {
    if (auth.status === "loading") return;
    let cancelled = false;
    void (async () => {
      try {
        const meta = await getMeta(ns);
        if (!cancelled) setPhase(meta ? "unlock" : "create");
      } catch {
        if (!cancelled) setProblem(t("errors.storage"));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [auth.status, ns, t]);

  const refresh = useCallback(async () => {
    setDocs(await listDocs(ns));
  }, [ns]);

  async function createVault() {
    setProblem(null);
    if (passphrase.length < MIN_PASSPHRASE) {
      setProblem(t("create.tooShort", { min: MIN_PASSPHRASE }));
      return;
    }
    if (passphrase !== confirm) {
      setProblem(t("create.mismatch"));
      return;
    }
    setBusy(true);
    try {
      const salt = randomBytes(16);
      const derived = await deriveKey(passphrase, salt);
      const verifier = await makeVerifier(derived);
      await putMeta({ ns, salt: toBase64(salt), verifier, createdAt: Date.now() });
      setKey(derived);
      setPassphrase("");
      setConfirm("");
      await refresh();
      setPhase("open");
    } catch {
      setProblem(t("errors.generic"));
    } finally {
      setBusy(false);
    }
  }

  async function unlockVault() {
    setProblem(null);
    setBusy(true);
    try {
      const meta = await getMeta(ns);
      if (!meta) {
        setPhase("create");
        return;
      }
      const derived = await deriveKey(passphrase, fromBase64(meta.salt));
      if (!(await verifierMatches(derived, meta.verifier))) {
        setProblem(t("unlock.wrong"));
        return;
      }
      setKey(derived);
      setPassphrase("");
      await refresh();
      setPhase("open");
    } catch {
      setProblem(t("errors.generic"));
    } finally {
      setBusy(false);
    }
  }

  function lock() {
    setKey(null);
    setDocs([]);
    setProblem(null);
    setPhase("unlock");
  }

  async function addFile(file: File) {
    if (!key) return;
    setProblem(null);
    if (file.size > MAX_BYTES) {
      setProblem(t("open.tooBig", { mb: Math.floor(MAX_BYTES / (1024 * 1024)) }));
      return;
    }
    setBusy(true);
    try {
      const bytes = await file.arrayBuffer();
      const sealed = await seal(key, bytes);
      await putDoc({
        id: newId(),
        ns,
        name: file.name || t("open.untitled"),
        type: file.type || "application/octet-stream",
        size: file.size,
        addedAt: Date.now(),
        sealed,
      });
      await refresh();
    } catch {
      setProblem(t("errors.generic"));
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function download(meta: VaultDocMeta) {
    if (!key) return;
    setProblem(null);
    try {
      const record = await getDoc(meta.id);
      if (!record) return;
      const plain = await open(key, record.sealed);
      const blob = new Blob([plain], { type: record.type });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = record.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setProblem(t("errors.generic"));
    }
  }

  async function remove(meta: VaultDocMeta) {
    if (!window.confirm(t("open.confirmDelete", { name: meta.name }))) return;
    try {
      await deleteDoc(meta.id);
      await refresh();
    } catch {
      setProblem(t("errors.generic"));
    }
  }

  // ---------------------------------------------------------------- views

  if (phase === "loading") {
    return <p className="text-ink-muted">{t("loading")}</p>;
  }

  if (phase === "create") {
    return (
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void createVault();
        }}
      >
        <div>
          <h2 className="text-xl">{t("create.title")}</h2>
          <p className="mt-2 text-ink-soft">{t("create.body")}</p>
        </div>

        <Field
          id="vault-pass"
          label={t("create.passphraseLabel")}
          hint={t("create.passphraseHint", { min: MIN_PASSPHRASE })}
          value={passphrase}
          onChange={setPassphrase}
          reveal={reveal}
          onReveal={() => setReveal((shown) => !shown)}
          revealLabel={reveal ? t("hide") : t("show")}
          autoComplete="new-password"
          disabled={busy}
        />
        <Field
          id="vault-confirm"
          label={t("create.confirmLabel")}
          value={confirm}
          onChange={setConfirm}
          reveal={reveal}
          autoComplete="new-password"
          disabled={busy}
        />

        <Note>{t("forgotWarning")}</Note>
        {isLocal && <Note>{t("deviceNote")}</Note>}
        <Problem text={problem} />

        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy || !passphrase || !confirm}>
          {busy ? t("create.working") : t("create.button")}
        </Button>
      </form>
    );
  }

  if (phase === "unlock") {
    return (
      <form
        className="space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          void unlockVault();
        }}
      >
        <div>
          <h2 className="text-xl">{t("unlock.title")}</h2>
          <p className="mt-2 text-ink-soft">{t("unlock.body")}</p>
        </div>

        <Field
          id="vault-unlock"
          label={t("unlock.passphraseLabel")}
          value={passphrase}
          onChange={setPassphrase}
          reveal={reveal}
          onReveal={() => setReveal((shown) => !shown)}
          revealLabel={reveal ? t("hide") : t("show")}
          autoComplete="current-password"
          disabled={busy}
        />

        <Problem text={problem} />

        <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={busy || !passphrase}>
          {busy ? t("unlock.working") : t("unlock.button")}
        </Button>
      </form>
    );
  }

  // phase === "open"
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl">{t("open.title")}</h2>
          <p className="mt-1 text-sm text-ink-muted">{t("open.subtitle")}</p>
        </div>
        <Button variant="secondary" onClick={lock}>
          {t("open.lock")}
        </Button>
      </div>

      <div className="rounded-2xl border border-dashed border-sage-200 bg-sage-50 p-5 text-center">
        <input
          ref={fileRef}
          type="file"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void addFile(file);
          }}
          disabled={busy}
        />
        <p className="text-ink-soft">{t("open.addHint")}</p>
        <Button
          className="mt-4 w-full sm:w-auto"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          {busy ? t("open.adding") : t("open.addButton")}
        </Button>
      </div>

      <Problem text={problem} />

      {docs.length === 0 ? (
        <p className="text-ink-muted">{t("open.empty")}</p>
      ) : (
        <ul className="space-y-3">
          {docs.map((doc) => (
            <li
              key={doc.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-cream px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-ink">{doc.name}</p>
                <p className="text-sm text-ink-muted">
                  {formatSize(doc.size)} · {formatDate(doc.addedAt)}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button variant="secondary" onClick={() => void download(doc)}>
                  {t("open.download")}
                </Button>
                <Button variant="quiet" onClick={() => void remove(doc)}>
                  {t("open.delete")}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-ink-muted">{t("security")}</p>
    </div>
  );
}

// --------------------------------------------------------------------------

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(ms: number): string {
  try {
    return new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

const box =
  "mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 text-base text-ink " +
  "placeholder:text-ink-muted focus:border-sage-400 disabled:opacity-60";

function Field({
  id,
  label,
  hint,
  value,
  onChange,
  reveal,
  onReveal,
  revealLabel,
  autoComplete,
  disabled,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  reveal: boolean;
  onReveal?: () => void;
  revealLabel?: string;
  autoComplete: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <label htmlFor={id} className="text-base font-medium text-ink">
          {label}
        </label>
        {onReveal && (
          <button
            type="button"
            onClick={onReveal}
            className="text-sm text-sage-700 underline-offset-4 hover:underline"
          >
            {revealLabel}
          </button>
        )}
      </div>
      {hint && <p className="mt-1 text-sm text-ink-muted">{hint}</p>}
      <input
        id={id}
        type={reveal ? "text" : "password"}
        autoComplete={autoComplete}
        dir="ltr"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className={box}
      />
    </div>
  );
}

function Note({ children }: { children: string }) {
  return <p className="rounded-2xl bg-sage-50 px-4 py-3 text-sm text-sage-800">{children}</p>;
}

function Problem({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <p className="rounded-2xl bg-clay-50 px-4 py-3 text-sm text-clay-700" role="alert">
      {text}
    </p>
  );
}
