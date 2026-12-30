// react/next stuff
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";

// components
import DashboardClient from "./DashboardClient";
import DevOwnerId from "@/components/UIComponents/DevOwnerId/DevOwnerId";
import PendingPosts from "@/components/PageComponents/dashboard/PendingPosts/PendingPosts";
import { authOptions } from "@/utils/authOptions";
import { canApprovePosts } from "@/utils/postPermissions";

export const metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

async function DashboardPage() {
  // only in development, so the production page never shows the ownerId
  const isDevelopment = process.env.NODE_ENV === "development";

  // proxy.js has already sent visitors without a login away, so this is only a safety net
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/dashboard/login");
  }

  // the section with posts awaiting approval is rendered only for the admin
  const showPendingPosts = canApprovePosts(session, process.env.ADMIN_ID);

  return (
    <>
      {showPendingPosts && <PendingPosts />}
      <DashboardClient user={session.user} />
      {isDevelopment && <DevOwnerId ownerId={session.user?.ownerId} />}
    </>
  );
}

export default DashboardPage;
