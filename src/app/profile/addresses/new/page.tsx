"use client";

import { Suspense } from "react";
import { RequireLogin } from "@/components/auth-guard";
import { AddressForm } from "@/components/address-form";

export default function NewAddressPage() {
  return (
    <Suspense>
      <RequireLogin next="/profile/addresses/new">{(s) => <AddressForm session={s} id="new" />}</RequireLogin>
    </Suspense>
  );
}
