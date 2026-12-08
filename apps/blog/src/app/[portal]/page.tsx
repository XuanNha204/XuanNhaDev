import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getVerifiedAdmin } from "@/lib/admin-auth";
import { isFirebaseConfigured } from "@/lib/firebase-admin";
import { getConfiguredAdminPath, safeEqual } from "@/lib/security";
import PortalClient from "@/components/portal/PortalClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Quản trị hệ thống",
  robots: { index: false, follow: false, nocache: true },
};

export default async function HiddenPortalPage({
  params,
}: {
  params: Promise<{ portal: string }>;
}) {
  const { portal } = await params;
  const configured = getConfiguredAdminPath();
  if (!configured || !safeEqual(portal, configured)) {
    notFound();
  }

  const admin = await getVerifiedAdmin();
  const firebaseReady = isFirebaseConfigured();

  return (
    <PortalClient
      portalKey={portal}
      initialAdmin={admin}
      serverFirebaseReady={firebaseReady}
    />
  );
}
