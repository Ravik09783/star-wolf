'use client';

/**
 * UPI payment QR of a printed sales invoice / POS receipt (lib/tally/upi.ts): the QR as an
 * SVG (one path, 4-module quiet zone, crisp edges) with "Scan to pay Rs. … via any UPI app"
 * and the UPI ID beside it. Renders nothing if the link cannot be encoded.
 */
import { useMemo } from 'react';
import { qrEncode, qrSvgPath } from '@/lib/tally/export/qr';
import type { UpiPayment } from '@/lib/tally/upi';

const QUIET = 4;

export function UpiQr({
  pay,
  size = 104,
  className = '',
}: {
  pay: UpiPayment;
  size?: number;
  className?: string;
}) {
  const code = useMemo(() => {
    try {
      return qrEncode(pay.uri);
    } catch {
      return null;
    }
  }, [pay.uri]);
  if (!code) return null;
  const n = code.size + QUIET * 2;
  return (
    <div className={`t-pd-upi ${className}`} data-testid="t-print-upi">
      <svg
        className="t-pd-upi-qr"
        viewBox={`0 0 ${n} ${n}`}
        width={size}
        height={size}
        shapeRendering="crispEdges"
        role="img"
        aria-label={`UPI payment QR code. ${pay.text}`}
        data-testid="t-print-upi-qr"
        data-uri={pay.uri}
      >
        <rect width={n} height={n} fill="#fff" />
        <path d={qrSvgPath(code, QUIET)} fill="#000" />
      </svg>
      <div className="t-pd-upi-text">
        <div className="t-pd-strong" data-testid="t-print-upi-text">
          {pay.text}
        </div>
        <div>UPI ID : {pay.vpa}</div>
        {pay.payee ? <div>Payee : {pay.payee}</div> : null}
      </div>
    </div>
  );
}
