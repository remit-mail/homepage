// Blocks that wait for a part of Remit to work on app.remit.email. Set one to true to show it.
export const blocks = {
  // Waits for the limits of the spam check. Then also name the warnings in the last paragraph of "Run it yourself".
  warnings: false,
  // Signing in with Google, for calendars.
  googleCalendar: false,
  // Signing in with Google, for mail. Needs googleCalendar. Its last "How long" sentence changes once
  // https://github.com/remit-mail/reader/issues/1819 is fixed and released.
  googleMail: false,
};

// Who runs app.remit.email. While one is empty, the pages show an [OPEN] mark there.
export const operator = {
  name: "",
  email: "",
};

// The day the privacy page goes public or last changed, such as "23 December 2026".
export const privacyLastChanged = "";
