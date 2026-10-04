"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BrokenArt, RetryIcon, StatePage, bigBtn } from "@/components/states";

export default function ErrorPage({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <StatePage
      art={<BrokenArt />}
      plain="Something went"
      accent="wrong"
      text="That's on us, not you. Your basket is saved. Try again in a moment."
      extra={<span style={{ fontSize: 12, fontWeight: 700, color: "#A9A6A0" }}>Error 500</span>}
      actions={
        <>
          <button type="button" onClick={() => retry()} style={bigBtn(true)}>
            <RetryIcon />
            Try again
          </button>
          <Link href="/" style={bigBtn(false)}>
            Go to home
          </Link>
        </>
      }
    />
  );
}
