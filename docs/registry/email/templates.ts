/**
 * RSSB ready emails: every one made only of the parts in email.ts, in the Postmark order, with the
 * Notify restraint. Each returns an EmailLayout; renderEmail(layout) gives the subject, the
 * preheader, the HTML and the plain-text twin. The words come from the product's translation
 * files; these are the English ones.
 *
 *   accountCreated            a member's account is ready
 *   oneTimeCode               the code to sign in (no button: the code is the job)
 *   passwordReset             a link to choose a new password
 *   applicationReceived       the reference box and one button
 *   documentMissing           numbered steps and one button
 *   applicationApproved       the decision, the details, one button
 *   applicationNotApproved    the decision, the reason, what the person can do, one button
 *   paymentSent               detail rows, one button
 *   declarationDue            for an employer: the month, the date, one button
 *   survivorNotice            the notice to a survivor after a member's death: the plainest, no
 *                             button, no picture
 *
 * Needs: email.ts and email-tokens.ts beside this file.
 */
import { EmailButton, EmailDetails, EmailHeading, EmailInset, EmailSignoff, EmailSteps, EmailSubcopy, EmailText, type EmailLayout, type EmailSender } from "./email";

/** RSSB as the sender. logoSrc is the product's hosted copy of the logo (PNG, https). */
export function rssbSender(logoSrc: string): EmailSender {
  return {
    name: "RSSB",
    fullName: "Rwanda Social Security Board",
    logoSrc,
    address: "Kigali, Rwanda",
    website: "https://www.rssb.rw",
    phone: "4044",
  };
}

const SIGNOFF = EmailSignoff("Kind regards,", "The RSSB team");
const SUBCOPY_LEAD = "If the button does not work, copy this address into your browser:";
const NEVER_ASK = "RSSB will never ask for your password or PIN by email, text message or phone.";

export function accountCreated(sender: EmailSender, d: { firstName: string; rssbNumber: string; signInUrl: string }): EmailLayout {
  return {
    subject: "Your RSSB account is ready",
    preheader: `Sign in with your RSSB number ${d.rssbNumber}.`,
    sender,
    why: "You got this email because an RSSB account was created with this email address.",
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText("Your RSSB account is ready. You can now see your contributions, your medical cover and your pension in one place."),
      EmailInset({ label: "Your RSSB number", value: d.rssbNumber }),
      EmailText("Sign in with this number and the password you chose."),
      EmailButton("Sign in", d.signInUrl),
      EmailText(NEVER_ASK),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.signInUrl),
    ],
  };
}

export function oneTimeCode(sender: EmailSender, d: { code: string; minutes: number }): EmailLayout {
  return {
    subject: `${d.code} is your RSSB sign-in code`,
    preheader: `The code works for ${d.minutes} minutes.`,
    sender,
    why: "You got this email because someone asked to sign in to your RSSB account.",
    parts: [
      EmailText("Your sign-in code is:"),
      EmailInset({ label: "Sign-in code", value: d.code }),
      EmailText(`It works for ${d.minutes} minutes. Type it on the sign-in page; never give it to anyone, RSSB staff included.`),
      EmailText("If you did not try to sign in, you can ignore this email: nobody can sign in without the code."),
      SIGNOFF,
    ],
  };
}

export function passwordReset(sender: EmailSender, d: { firstName: string; resetUrl: string; minutes: number }): EmailLayout {
  return {
    subject: "Choose a new RSSB password",
    preheader: `The link works for ${d.minutes} minutes.`,
    sender,
    why: "You got this email because someone asked to reset the password of your RSSB account.",
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText(`We got a request to reset your password. The link works for ${d.minutes} minutes.`),
      EmailButton("Choose a new password", d.resetUrl),
      EmailText("If you did not ask for this, ignore this email: your password stays the same."),
      EmailText(NEVER_ASK),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.resetUrl),
    ],
  };
}

export function applicationReceived(sender: EmailSender, d: { firstName: string; service: string; reference: string; days: number; followUrl: string }): EmailLayout {
  return {
    subject: `We received your ${d.service} application (${d.reference})`,
    preheader: `Your application number is ${d.reference}. We reply within ${d.days} working days.`,
    sender,
    why: "You got this email because you sent an application to RSSB.",
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText(`We received your ${d.service} application. We will check it and reply within ${d.days} working days.`),
      EmailInset({ label: "Application number", value: d.reference }),
      EmailText("Keep this number. You need it if you call us about your application."),
      EmailButton("Follow your application", d.followUrl),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.followUrl),
    ],
  };
}

export function documentMissing(sender: EmailSender, d: { firstName: string; service: string; reference: string; document: string; dueDate: string; uploadUrl: string }): EmailLayout {
  return {
    subject: `A document is missing from your application (${d.reference})`,
    preheader: `Add the ${d.document} by ${d.dueDate}.`,
    sender,
    why: `You got this email because your ${d.service} application ${d.reference} needs a document.`,
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText([`Your ${d.service} application needs one more document before we can decide. Add it by `, { strong: d.dueDate }, "."]),
      EmailSteps([[`Find the ${d.document}.`], ["Take a clear photo of it, or scan it."], ["Add it to your application with the button below."]]),
      EmailButton("Add the document", d.uploadUrl),
      EmailText(["Your application number is ", { strong: d.reference }, "."]),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.uploadUrl),
    ],
  };
}

export function applicationApproved(sender: EmailSender, d: { firstName: string; service: string; reference: string; amount: string; firstPayment: string; detailsUrl: string }): EmailLayout {
  return {
    subject: `Your ${d.service} application is approved (${d.reference})`,
    preheader: `The first payment, ${d.amount}, is on ${d.firstPayment}.`,
    sender,
    why: `You got this email because RSSB decided on your ${d.service} application.`,
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText(`Your ${d.service} application is approved.`),
      EmailDetails([
        { label: "Application number", value: d.reference },
        { label: "Monthly amount", value: d.amount, strong: true },
        { label: "First payment", value: d.firstPayment, strong: true },
      ]),
      EmailButton("See the decision", d.detailsUrl),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.detailsUrl),
    ],
  };
}

export function applicationNotApproved(sender: EmailSender, d: { firstName: string; service: string; reference: string; reason: string; appealBy: string; detailsUrl: string }): EmailLayout {
  return {
    subject: `Your ${d.service} application was not approved (${d.reference})`,
    preheader: `You can ask us to look again until ${d.appealBy}.`,
    sender,
    why: `You got this email because RSSB decided on your ${d.service} application.`,
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText(`We could not approve your ${d.service} application.`),
      EmailInset({ notice: [`Why: ${d.reason}`] }),
      EmailText(["If you think we got it wrong, you can ask us to look again until ", { strong: d.appealBy }, ". Add anything that shows what we missed."]),
      EmailButton("Ask us to look again", d.detailsUrl),
      EmailText(["Your application number is ", { strong: d.reference }, "."]),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.detailsUrl),
    ],
  };
}

export function paymentSent(sender: EmailSender, d: { firstName: string; what: string; amount: string; date: string; account: string; reference: string; statementUrl: string }): EmailLayout {
  return {
    subject: `We sent your ${d.what}: ${d.amount}`,
    preheader: `${d.amount} sent on ${d.date} to ${d.account}.`,
    sender,
    why: `You got this email because RSSB pays your ${d.what} to this account.`,
    parts: [
      EmailText(`Dear ${d.firstName},`, { greeting: true }),
      EmailText(`We sent your ${d.what}. It can take up to 2 working days to show in your account.`),
      EmailDetails([
        { label: "Amount", value: d.amount, strong: true },
        { label: "Sent on", value: d.date },
        { label: "To", value: d.account },
        { label: "Payment reference", value: d.reference, strong: true },
      ]),
      EmailButton("See your statement", d.statementUrl),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.statementUrl),
    ],
  };
}

export function declarationDue(sender: EmailSender, d: { contactName: string; employer: string; month: string; dueDate: string; declareUrl: string }): EmailLayout {
  return {
    subject: `Declare ${d.month} contributions by ${d.dueDate}`,
    preheader: `${d.employer}: the ${d.month} declaration is due on ${d.dueDate}.`,
    sender,
    why: `You got this email because you are the RSSB contact for ${d.employer}.`,
    parts: [
      EmailText(`Dear ${d.contactName},`, { greeting: true }),
      EmailText(["The contributions declaration for ", { strong: d.month }, ` is due on `, { strong: d.dueDate }, `. It covers every employee of ${d.employer} paid that month.`]),
      EmailText("A late declaration adds a penalty to what you pay."),
      EmailButton("Declare contributions", d.declareUrl),
      SIGNOFF,
      EmailSubcopy(SUBCOPY_LEAD, d.declareUrl),
    ],
  };
}

/** The notice to a survivor after a member's death: the plainest form. No button, no picture, one condolence sentence, what happens next, who to call. */
export function survivorNotice(sender: EmailSender, d: { survivorName: string; memberName: string; reference: string }): EmailLayout {
  return {
    subject: `About ${d.memberName}'s pension`,
    preheader: "What happens next, and who to call.",
    sender,
    why: `You got this email because you are registered as ${d.memberName}'s dependant.`,
    parts: [
      EmailText(`Dear ${d.survivorName},`, { greeting: true }),
      EmailText(`We are very sorry for the loss of ${d.memberName}.`),
      EmailText(`We have stopped ${d.memberName}'s pension payments, so no money is paid by mistake. You do not need to do anything for this.`),
      EmailText("As a registered dependant, you may be able to receive a survivor's pension. We will write to you within 10 working days to explain it and to ask for the documents we need."),
      EmailText(["If you have a question, call ", { strong: "4044" }, " free, and give this number: ", { strong: d.reference }, "."]),
      SIGNOFF,
    ],
  };
}

/** The three emails the docs show live and the tests check, with real copy. */
export function exampleEmails(logoSrc: string) {
  const s = rssbSender(logoSrc);
  return {
    "application-received": applicationReceived(s, { firstName: "Aline", service: "old-age pension", reference: "PA2502A014", days: 30, followUrl: "https://www.rssb.rw/applications/PA2502A014" }),
    "payment-sent": paymentSent(s, { firstName: "Aline", what: "monthly pension", amount: "RWF 694,842", date: "28 Nov 2026", account: "Bank of Kigali, account ending 4821", reference: "PY2611B207", statementUrl: "https://www.rssb.rw/statements" }),
    "survivor-notice": survivorNotice(s, { survivorName: "Jean", memberName: "Julie Ineza", reference: "SV2611C031" }),
  } as const;
}

/** Every ready email, for the docs list. */
export function allEmails(logoSrc: string) {
  const s = rssbSender(logoSrc);
  return {
    "account-created": accountCreated(s, { firstName: "Aline", rssbNumber: "10512288K", signInUrl: "https://www.rssb.rw/sign-in" }),
    "one-time-code": oneTimeCode(s, { code: "482 193", minutes: 10 }),
    "password-reset": passwordReset(s, { firstName: "Aline", resetUrl: "https://www.rssb.rw/reset-password/7f3a9c", minutes: 30 }),
    ...exampleEmails(logoSrc),
    "document-missing": documentMissing(s, { firstName: "Aline", service: "maternity leave", reference: "ML2611A118", document: "child's birth certificate", dueDate: "15 Dec 2026", uploadUrl: "https://www.rssb.rw/applications/ML2611A118/documents" }),
    "application-approved": applicationApproved(s, { firstName: "Aline", service: "old-age pension", reference: "PA2502A014", amount: "RWF 694,842", firstPayment: "28 Dec 2026", detailsUrl: "https://www.rssb.rw/applications/PA2502A014" }),
    "application-not-approved": applicationNotApproved(s, { firstName: "Eric", service: "occupational hazard", reference: "OH2610B044", reason: "the accident report does not say the injury happened at work.", appealBy: "31 Jan 2027", detailsUrl: "https://www.rssb.rw/applications/OH2610B044" }),
    "declaration-due": declarationDue(s, { contactName: "Claudine", employer: "Umucyo Builders Ltd", month: "November 2026", dueDate: "15 Dec 2026", declareUrl: "https://www.rssb.rw/employer/declarations" }),
  } as const;
}
