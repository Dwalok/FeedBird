import { LoadingState } from "@/components/ui/LoadingState";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen px-4 py-6 lg:px-8">
      <div className="mx-auto max-w-[1280px]">
        <LoadingState />
      </div>
    </div>
  );
}
