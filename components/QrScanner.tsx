"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import type QrScannerClass from "qr-scanner";
import { parseTableIdFromQr } from "@/lib/utils";

type QrScannerProps = {
  onDetected: (tableId: string) => void;
};

const QrScanner = ({ onDetected }: QrScannerProps) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const scannerRef = useRef<QrScannerClass | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      await scannerRef.current.stop();
      scannerRef.current.destroy();
      scannerRef.current = null;
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const startScanner = async () => {
      if (!isScanning || !videoRef.current) return;
      if (!("mediaDevices" in navigator)) {
        setError("カメラが利用できません。手入力でテーブル番号を指定してください。");
        return;
      }

      try {
        const { default: QrScannerLib } = await import("qr-scanner");
        QrScannerLib.WORKER_PATH = "/qr-scanner-worker.min.js";

        const scanner = new QrScannerLib(
          videoRef.current,
          (result: { data: string }) => {
            if (!result?.data) return;
            const parsed = parseTableIdFromQr(result.data);
            if (!parsed) {
              setError("QRコードからテーブル番号が読み取れませんでした。");
              return;
            }
            onDetected(parsed);
            setIsScanning(false);
          },
          {
            preferredCamera: "environment",
            highlightScanRegion: true,
            highlightCodeOutline: true,
          },
        );

        scannerRef.current = scanner;
        await scanner.start();
        if (isCancelled) {
          await scanner.stop();
          scanner.destroy();
        } else {
          setError(null);
        }
      } catch (err) {
        console.error(err);
        setError(
          "カメラの起動に失敗しました。HTTPS環境とカメラ権限を確認してください。",
        );
        setIsScanning(false);
      }
    };

    startScanner();

    return () => {
      isCancelled = true;
      void stopScanner();
    };
  }, [isScanning, onDetected, stopScanner]);

  const handleManualSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseTableIdFromQr(manualInput);
    if (!parsed) {
      setError("テーブル番号を入力してください。");
      return;
    }
    onDetected(parsed);
    setManualInput("");
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          if (isScanning) {
            void stopScanner();
            setIsScanning(false);
            return;
          }
          setIsScanning(true);
        }}
        className="w-full rounded-lg bg-zinc-900 px-4 py-3 text-lg font-semibold text-white shadow-sm transition hover:bg-zinc-700"
      >
        {isScanning ? "スキャンを停止" : "QRコードをスキャン"}
      </button>

      {isScanning && (
        <div className="overflow-hidden rounded-xl border border-zinc-200">
          <video
            ref={videoRef}
            className="aspect-[3/4] w-full bg-black object-cover"
            autoPlay
            muted
            playsInline
          />
        </div>
      )}

      {error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {error}
        </p>
      )}

      <div className="space-y-2 rounded-lg border border-dashed border-zinc-300 p-4">
        <h3 className="text-sm font-semibold text-zinc-800">テーブル番号を手入力</h3>
        <form onSubmit={handleManualSubmit} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="tableId" className="sr-only">
            Table ID
          </label>
          <input
            id="tableId"
            name="tableId"
            aria-label="テーブル番号を入力"
            inputMode="numeric"
            value={manualInput}
            onChange={(event) => setManualInput(event.target.value)}
            className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-base focus:border-zinc-900 focus:outline-none"
            placeholder="例: 12"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-base font-semibold text-white transition hover:bg-zinc-700 sm:w-auto"
          >
            メニューへ
          </button>
        </form>
        <p className="text-xs text-zinc-500">
          サンプルQR: <code className="font-mono text-zinc-700">TABLE:12</code>
        </p>
      </div>
    </div>
  );
};

export default QrScanner;
