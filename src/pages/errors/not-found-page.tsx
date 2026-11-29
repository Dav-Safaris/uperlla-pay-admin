import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { paths } from "@/routes/paths";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="font-heading text-5xl font-extrabold text-teal-600">404</p>
      <h1 className="text-xl">Page not found</h1>
      <Button asChild>
        <Link to={paths.overview}>Back to overview</Link>
      </Button>
    </div>
  );
}
