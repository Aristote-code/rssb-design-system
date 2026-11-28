/**
 * RSSB AuthLayout: the frame of every sign-in page: sign in (National ID or phone with a password,
 * or a one-time code), forgot password, verify the code, a locked account. One centred card on the
 * page, the product's logo above it and the language switcher at the top, so people can change
 * language before they type anything.
 *
 *   top        the logo (logo-height, 40) at the start and the language switcher at the end
 *   card       dialog-sm-width (440) wide, bg-surface, border-default, radius-xl, shadow-subtle,
 *              space-32 inside (space-24 below 640, where the card loses its edge and fills the
 *              screen, as Untitled UI's log in pages)
 *   head       an optional FeaturedIcon (lock for a locked account, sms for a code sent), the title
 *              (h1, feature-bold) and one line under it (content-regular, text-secondary), centred
 *   body       the form: Inputs, OtpInput, Alerts, and its full-width primary Button
 *   footer     one line under the card (caption-regular, text-secondary): "New to RSSB? Register",
 *              a help line, a back link
 *
 * Not a landmark itself: render it as the content of the page's <main>.
 *
 * Measured from Untitled UI's log in card (440 wide, 32 / 40 padding, 24 between parts, title 24,
 * shadow-sm on bg-secondary) and AlignUI's sign-in form (fields 12 apart, a full-width Button).
 *
 * Needs: the RSSB tokens (tokens.css) and Tailwind preset (rssb-preset.cjs), Tailwind CSS 3.4+ and
 * the cn helper. Every class is an RSSB preset class.
 */
import * as React from "react";
import { cn } from "@/lib/cn";

/**
 * Colour tokens, read by npm run check:contrast and npm run specs: the page behind the card, the card
 * and its edge, the title, and the line under it and the footer.
 */
const colours = {
  page: {
    bg: "bg-subtle",
    fg: "text-secondary",
  },
  card: {
    bg: "bg-surface",
    fg: "text-primary",
    border: "border-default",
  },
  description: {
    bg: "bg-surface",
    fg: "text-secondary",
  },
};

export type AuthLayoutProps = Omit<React.HTMLAttributes<HTMLDivElement>, "title"> & {
  /** The product's logo: an <img> (alt names the product: "RSSB") or the product's mark. */
  logo?: React.ReactNode;
  /** The LanguageSwitcher (variant="menu", trigger="outline"), at the top end. */
  language?: React.ReactNode;
  /** A FeaturedIcon over the title, for a page that is a state rather than a form: a code sent (sms), a locked account (lock), a password changed (tick-circle). */
  icon?: React.ReactNode;
  /** The page's title: "Sign in", "Reset your password", "Enter the code". */
  title: React.ReactNode;
  /** The title's element: "h1" (default) on a sign-in page of its own; "h2" when the card sits under another h1 (signing in again inside a public page, a help article showing the step). */
  titleAs?: "h1" | "h2";
  /** One line under the title: what to do, or where the code went. */
  description?: React.ReactNode;
  /** One line under the card: "New to RSSB? Register", "Back to sign in", a help number. */
  footer?: React.ReactNode;
  /** The form. */
  children: React.ReactNode;
};

/** The frame of a sign-in page: logo and language on top, one centred card, a line under it. */
export const AuthLayout = React.forwardRef<HTMLDivElement, AuthLayoutProps>(function AuthLayout(
  { logo, language, icon, title, titleAs: Title = "h1", description, footer, className, children, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...props}
      data-rssb="auth-layout"
      className={cn("flex min-h-full flex-col font-sans sm:px-24 sm:pb-48", colours.card.bg, "sm:bg-subtle", className)}
    >
      <div data-part="top" className="flex items-center justify-between gap-16 px-16 py-16 sm:px-0 sm:py-24">
        <div data-part="logo" className="flex h-logo-height shrink-0 items-center [&>img]:h-full [&>img]:w-auto">
          {logo}
        </div>
        {language ? <div data-part="language">{language}</div> : null}
      </div>
      <div data-part="card-area" className="flex flex-1 flex-col items-center sm:pt-24">
        <div
          data-part="card"
          className={cn(
            "flex w-full max-w-dialog-sm-width flex-col gap-24 px-16 pb-24 sm:rounded-xl sm:border sm:border-solid sm:px-32 sm:py-32 sm:shadow-subtle",
            colours.card.bg,
            colours.card.fg,
            colours.card.border,
          )}
        >
          <div data-part="head" className="flex flex-col items-center gap-16 text-center">
            {icon}
            <div className="flex flex-col gap-8">
              <Title className="m-0 break-words text-feature-bold">{title}</Title>
              {description ? <p className={cn("m-0 text-content-regular", colours.description.fg)}>{description}</p> : null}
            </div>
          </div>
          <div data-part="body" className="flex flex-col gap-16">
            {children}
          </div>
        </div>
        {footer ? (
          <div data-part="footer" className={cn("mt-24 max-w-dialog-sm-width px-16 text-center text-caption-regular", colours.page.fg)}>
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
});
