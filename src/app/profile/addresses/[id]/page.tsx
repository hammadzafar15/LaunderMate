"use client";

import { Suspense, use } from "react";
import { RequireLogin } from "@/components/auth-guard";
import { AddressForm } from "@/components/address-form";

export default function EditAddressPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <Suspense>
      <RequireLogin next={`/profile/addresses/${id}`}>{(s) => <AddressForm session={s} id={id} />}</RequireLogin>
    </Suspense>
  );
}
