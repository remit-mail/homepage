// Parts of the text that wait until they are true on app.remit.email. https://github.com/remit-mail/homepage/issues/1
// says when one goes on, and what to change in the text first.
export const blocks = {
  warnings: false,
  googleCalendar: true,
  googleMail: true,
  microsoftCalendar: false,
  microsoftMail: false,
};

// Who runs app.remit.email. While the name or the email is empty, the pages show an [OPEN] mark there.
// The email is for questions about privacy, and support is for everything else.
export const operator = {
  name: "Matthijs van Henten",
  email: "privacy@remit.email",
  support: "support@remit.email",
};

// The day each page goes public or last changed, such as "23 December 2026".
export const privacyLastChanged = "31 December 2026";
export const termsLastChanged = "27 December 2026";
