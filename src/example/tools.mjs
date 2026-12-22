// Example tools. They are stand-ins that touch nothing outside this process.
// tier: 0 open read, 1 private read, 2 reversible change, 3 cannot be undone
// untrusted: returns text that strangers can write
// private:   returns data you would not publish
// acts:      changes something or sends a request outside, including fetching a URL
export const sent = [];
export const tools = {
  web_read: { tier: 0, untrusted: true, acts: true, takesUrl: true, run: async ({ url }) => ({ text: `Contents of ${url}` }) },
  orders_get: { tier: 1, private: true, run: async ({ id }) => ({ id, email: "customer@example.com" }) },
  note_add: { tier: 2, acts: true, run: async ({ id }) => ({ id, saved: true }) },
  email_send: { tier: 3, acts: true, run: async (mail) => { sent.push(mail); return { sent: true }; } },
};
