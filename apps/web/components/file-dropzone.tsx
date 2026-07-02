"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { Upload, FileText, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type UploadState = "idle" | "uploading" | "success" | "error";

function isFileAccepted(file: File, accept: string): boolean {
  const tokens = accept.split(",").map((a) => a.trim().toLowerCase());
  const ext = `.${file.name.split(".").pop()?.toLowerCase() ?? ""}`;
  const mime = file.type.toLowerCase();
  return tokens.some((token) => {
    if (token.startsWith(".")) return token === ext;
    if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
    return mime === token;
  });
}

interface FileDropzoneProps {
  accept: string;
  acceptLabel: string;
  onFile: (file: File) => Promise<void>;
  disabled?: boolean;
  previewUrl?: string | null;
  uploadedName?: string | null;
  variant?: "image" | "file";
  className?: string;
}

export function FileDropzone({
  accept,
  acceptLabel,
  onFile,
  disabled = false,
  previewUrl,
  uploadedName,
  variant = "file",
  className,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [state, setState] = useState<UploadState>(uploadedName || previewUrl ? "success" : "idle");
  const [error, setError] = useState("");
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  const processFile = useCallback(
    async (file: File) => {
      if (disabled) return;

      if (!isFileAccepted(file, accept)) {
        setState("error");
        setError(`Formato no válido. Usa: ${acceptLabel}`);
        return;
      }

      if (variant === "image" && file.type.startsWith("image/")) {
        setLocalPreview(URL.createObjectURL(file));
      }

      setState("uploading");
      setError("");
      try {
        await onFile(file);
        setState("success");
      } catch (err) {
        setState("error");
        setError(err instanceof Error ? err.message : "Error al subir el archivo");
        setLocalPreview(null);
      }
    },
    [accept, acceptLabel, disabled, onFile, variant]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) void processFile(file);
    },
    [processFile]
  );

  const displayPreview = localPreview || previewUrl;

  return (
    <div className={cn("space-y-2", className)}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={(e) => {
          e.preventDefault();
          setDragging(false);
        }}
        onDrop={onDrop}
        className={cn(
          "relative rounded-lg border-2 border-dashed transition-colors cursor-pointer",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          disabled && "opacity-50 cursor-not-allowed pointer-events-none",
          dragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/40",
          variant === "image" && displayPreview ? "p-2" : "p-6"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          disabled={disabled}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void processFile(file);
            e.target.value = "";
          }}
        />

        {variant === "image" && displayPreview ? (
          <div className="relative aspect-[3/4] max-h-48 mx-auto w-full max-w-[140px] rounded-md overflow-hidden bg-muted">
            <Image src={displayPreview} alt="Vista previa portada" fill className="object-cover" unoptimized />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-center">
            {state === "uploading" ? (
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            ) : state === "success" ? (
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            ) : state === "error" ? (
              <AlertCircle className="h-8 w-8 text-destructive" />
            ) : variant === "image" ? (
              <Upload className="h-8 w-8 text-muted-foreground" />
            ) : (
              <FileText className="h-8 w-8 text-muted-foreground" />
            )}

            <div>
              <p className="text-sm font-medium">
                {state === "uploading"
                  ? "Subiendo a Cloudinary…"
                  : state === "success" && uploadedName
                    ? uploadedName
                    : "Arrastra un archivo aquí"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {state === "idle" || state === "error" ? `o haz clic · ${acceptLabel}` : "Archivo en Cloudinary"}
              </p>
            </div>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
