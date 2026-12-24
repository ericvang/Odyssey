// The local preview has one full Passport and one inbound request.
function friendIdentity(person, status, target, control = "") {
  const mira = person === "mira";
  const portrait = mira
    ? picture("mira")
    : '<b class="initials" aria-hidden="true">SR</b>';
  const content =
    portrait +
    "<span>" +
    (mira ? "Mira Chen" : "Sam Rivera") +
    "<small>" +
    status +
    "</small></span>";
  return (
    '<section class="connection">' +
    (target
      ? jump(content, target, "who")
      : '<section class="who">' + content + "</section>") +
    control +
    "</section>"
  );
}
function friendResults(query = "") {
  const match = query.trim().toLowerCase().replace(/^@/, "");
  const items = [];
  if (!app.blocked && "mira chen @mirawalks".includes(match)) {
    items.push(
      friendIdentity(
        "mira",
        "@mirawalks",
        app.removed ? "Trust" : "Profile",
        jump(
          app.removed ? "Connect" : "Message",
          app.removed ? "Trust" : "Profile/Chat",
          "circleAction",
        ),
      ),
    );
  }
  if ("sam rivera @samrivera".includes(match)) {
    items.push(
      friendIdentity(
        "sam",
        "@samrivera",
        app.accepted ? "Accepted" : null,
        app.accepted
          ? jump("Friends", "Accepted", "circleAction")
          : action("Accept", "accept", "circleAction solid"),
      ),
    );
  }
  return items.length
    ? "<h2>" +
        (match ? "Results" : "People you know") +
        "</h2>" +
        items.join("")
    : "<h2>No matches</h2><p>Try a first name or check the spelling of their username.</p>";
}
function friendsHome() {
  const connected = !app.blocked && !app.removed;
  const recent = connected
    ? '<section class="friendFeature"><h2>From Mira’s Passport</h2><section class="miniJournal">' +
      journeys
        .slice(0, 3)
        .map((j) =>
          jump(
            picture(j.photos[0]) + "<span>" + clean(j.title) + "</span>",
            "Profile/Outing/" + j.id,
          ),
        )
        .join("") +
      "</section>" +
      row("Compare rankings", "See how your favorites line up", "Picks/Mira") +
      "</section>"
    : "";
  return (
    header("Friends", "Activity", "Activity") +
    jump(
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>Find people by name or username',
      "People search",
      "findFriend",
    ) +
    (!app.accepted
      ? "<h2>Requests</h2>" +
        friendIdentity(
          "sam",
          "@samrivera · Wants to connect",
          null,
          action("Accept", "accept", "circleAction solid"),
        )
      : "") +
    "<h2>My circle</h2>" +
    (connected
      ? friendIdentity(
          "mira",
          "@mirawalks · " + journeys.length + " Odysseys",
          "Profile",
          jump("Message", "Profile/Chat", "circleAction"),
        )
      : "") +
    (app.accepted
      ? friendIdentity(
          "sam",
          "@samrivera",
          "Accepted",
          jump("Details", "Accepted", "circleAction"),
        )
      : "") +
    (!connected && !app.accepted
      ? "<p>Your friends’ shared Odysseys will appear here.</p>"
      : "") +
    recent +
    row(
      "Manage connections",
      app.blocked
        ? "1 blocked account"
        : app.removed
          ? "Review disconnected accounts"
          : "Friendship and visibility",
      "Trust",
    )
  );
}
function connectionDetails() {
  const connected = !app.blocked && !app.removed;
  const status = app.blocked
    ? "Blocked"
    : app.removed
      ? "Disconnected"
      : "Friends";
  return (
    header("Connection", "Friends") +
    friendIdentity(
      "mira",
      "@mirawalks · " + status,
      connected ? "Profile" : null,
      connected ? jump("Message", "Profile/Chat", "circleAction") : "",
    ) +
    (connected
      ? "<h2>What you share</h2>" +
        row(
          "Friends-only Odysseys",
          "Preview your Passport as a friend",
          "Visitor",
        ) +
        row("Privacy", "Review visibility for each Odyssey", "Privacy")
      : "<p>Mira can’t see your shared Odysseys or message you.</p>") +
    "<h2>Manage access</h2>" +
    (!app.blocked
      ? app.removed
        ? row(
            "Reconnect in demo",
            "Restore access to shared Odysseys",
            "!disconnect",
          )
        : friendConfirmation(
            "Remove friendship",
            "You’ll lose access to each other’s shared Odysseys.",
            "disconnect",
          )
      : "") +
    (app.blocked
      ? row("Unblock Mira", "You’ll stay disconnected", "!block")
      : friendConfirmation(
          "Block Mira",
          "Remove Mira and hide her activity and messages.",
          "block",
        )) +
    row("Report profile", "Preview a private report", "Report")
  );
}
function friendConfirmation(label, description, command) {
  return (
    "<details><summary>" +
    label +
    "</summary><p>" +
    description +
    "</p><footer><button data-cancel>Cancel</button>" +
    action(label, command, "circleAction solid") +
    "</footer></details>"
  );
}
function friendsView(r) {
  let html;
  switch (r) {
    case "Friends":
      html = friendsHome();
      break;
    case "People search":
      html =
        header("Find friends", "Friends", "Cancel") +
        '<input id="friendSearch" type="search" aria-label="Name or username" placeholder="Name or username" autocomplete="off" autocapitalize="none"><section aria-live="polite" id="friendMatches">' +
        friendResults() +
        "</section>";
      break;
    case "Trust":
      html = connectionDetails();
      break;
    case "Blocked":
      html = app.blocked
        ? header("Account blocked", "Friends", "Done") +
          friendIdentity("mira", "Blocked", "Trust") +
          "<h2>Connection removed</h2><p>Mira’s activity and messages are hidden. Unblocking won’t add her back to your circle.</p>" +
          primary("Return to friends", "Friends") +
          jump("Manage access", "Trust", "secondary")
        : connectionDetails();
      break;
    case "Accepted":
      html = app.accepted
        ? header("Connected", "Friends", "Done") +
          friendIdentity("sam", "@samrivera · Friends", null) +
          "<h2>Sam is in your circle</h2><p>Sam can see the Odysseys you share with friends. Private visits and personal rankings stay visible only to you.</p>" +
          row(
            "Review visibility",
            "Choose which Odysseys friends can see",
            "Privacy",
          ) +
          primary("See friend activity", "Activity")
        : friendsHome();
      break;
    case "Requested":
      html = header("Requests", "Friends") + friendResults();
      break;
    case "Report":
      html =
        header("Report profile", "Trust", "Cancel") +
        friendIdentity("mira", "@mirawalks", null) +
        '<h2>What happened?</h2><p>This is a preview. No report will be sent.</p><form id="reportPreview"><label>Reason<select required><option value="">Choose a reason</option><option>Spam</option><option>Harassment</option><option>Impersonation</option><option>Other</option></select></label><button type="submit" class="primary">Finish preview</button></form>';
      break;
    default:
      return null;
  }
  return '<section class="circle">' + html + "</section>";
}
function bindFriends(section, r) {
  if (r === "People search") {
    const field = section.querySelector("#friendSearch");
    field.oninput = () => {
      section.querySelector("#friendMatches").innerHTML = friendResults(
        field.value,
      );
    };
    field.focus({ preventScroll: true });
  }
  for (const cancel of section.querySelectorAll(".circle [data-cancel]"))
    cancel.onclick = () => {
      cancel.closest("details").open = false;
    };
  const report = section.querySelector("#reportPreview");
  if (report)
    report.onsubmit = (e) => {
      e.preventDefault();
      report.innerHTML =
        '<p role="status">Preview complete. Nothing was sent.</p>' +
        primary("Return to connection", "Trust");
    };
}
