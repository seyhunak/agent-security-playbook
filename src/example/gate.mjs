// A gate between a model and its tools. It is ordinary code, so no prompt can talk it round.
export function createGate({ tools, hosts, approve, log }) {
  const stopped = new Set(); // the off switch: "all", a session ID or a tool name

  function decide(session, name, args) {
    const tool = Object.hasOwn(tools, name) ? tools[name] : null;
    if (!tool) return ["deny", "unknown tool"];
    if (["all", session.id, name].some((x) => stopped.has(x))) return ["deny", "switched off"];
    if (tool.takesUrl && !allowed(args.url, hosts)) return ["deny", "address not on the list"];
    if (tool.tier === 3) return ["ask", "cannot be undone"];
    if (tool.acts && session.untrusted && session.private)
      return ["ask", "session holds private data and text from strangers"];
    return ["allow", "within limits"];
  }

  async function call(session, name, input) {
    const args = structuredClone(input); // what is checked and shown is exactly what runs
    let [verdict, reason] = decide(session, name, args);
    if (verdict === "ask") {
      const yes = await approve({ session: session.id, name, args: structuredClone(args), reason });
      const [now, why] = decide(session, name, args); // the switch may have been pulled meanwhile
      if (now === "deny") [verdict, reason] = [now, why];
      else [verdict, reason] = yes === true ? ["allow", "approved"] : ["deny", "not approved"];
    }
    log({ at: new Date().toISOString(), session: session.id, name, args, verdict, reason });
    if (verdict !== "allow") return { error: `Blocked: ${reason}.` };
    session.untrusted ||= Boolean(tools[name].untrusted); // marks are never cleared
    session.private ||= Boolean(tools[name].private);
    return tools[name].run(args);
  }

  return { call, stop: (x = "all") => stopped.add(x), resume: (x = "all") => stopped.delete(x) };
}

export function allowed(address, hosts) {
  if (!URL.canParse(address)) return false;
  const url = new URL(address);
  return url.protocol === "https:" && !url.port && !url.username && !url.password && hosts.includes(url.hostname);
}
