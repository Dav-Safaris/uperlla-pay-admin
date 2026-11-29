import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

// Each kind of toast uses the same colours as the matching status pills.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-xl !border !shadow-lg !text-sm !font-medium !gap-2.5",
          success: "!bg-teal-50 !border-teal-200 !text-teal-900 [&_svg]:!text-teal-600",
          error: "!bg-red-50 !border-red-200 !text-red-900 [&_svg]:!text-red-600",
          warning: "!bg-amber-50 !border-amber-200 !text-amber-900 [&_svg]:!text-amber-600",
          info: "!bg-navy-50 !border-navy-100 !text-navy-900 [&_svg]:!text-navy-600",
          loading: "!bg-white !border-navy-100 !text-navy-900",
          description: "!text-current !opacity-80 !font-normal",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
