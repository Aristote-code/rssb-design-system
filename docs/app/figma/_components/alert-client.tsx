"use client";

/**
 * A dismissible Alert for the Figma page: the page is drawn on the server, which cannot hand a
 * function to the Alert, so this gives it an onDismiss of its own. Pressing the button hides the
 * alert, as it would in a product.
 */
import { Alert, type AlertProps } from "@/registry/ui/alert";

export function DismissibleAlert(props: Omit<AlertProps, "onDismiss">) {
  return <Alert {...props} onDismiss={() => undefined} />;
}
