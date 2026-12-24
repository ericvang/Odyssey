async function build() {
  const rows = [
    [
      "Activity",
      "Odyssey",
      "Friends>Friends",
      "@Mira Chen~Saturday morning · North Harbor>Profile",
      "#A slow harbor morning",
      "%2.4 km~Walked~46 min~Outside~3~Stops",
      "M>Route",
      "0Harbor Coffee~Worth a detour · Mira>Stop",
      ":Split a cardamom bun before climbing the ridge.",
      "=Appreciate>Cheers;Save route>Saved",
      "!Explore all three stops>Route",
    ],
    [
      "Route",
      "Mira’s walk",
      "Activity>Activity",
      "#A slow harbor morning",
      "%2.4 km~Distance~46 min~Time~3~Stops",
      "M>World",
      "0Harbor Coffee~01 · Worth a detour>Stop",
      "2Alder Books~02 · Plan a trip>Bookshop",
      "1Fern Observatory~03 · Plan a trip>Viewpoint",
      "!Save this route>Saved",
    ],
    [
      "Stop",
      "Harbor Coffee",
      "Route>Route",
      "P0",
      "@Mira Chen~Ferry Lane · Saturday>Profile",
      ":Split a cardamom bun before the walk up the ridge. I’d come back for the window seat.",
      "+Worth a detour~Mira’s recommendation>Route",
      "=Save place>Saved;My rating>Rating",
      "!Log a private visit>Receipt",
    ],
    [
      "Bookshop",
      "Alder Books",
      "Route>Route",
      "P2",
      "#Quay Street",
      ":Mira found a field guide to the birds along the harbor. Look under the stairs for local titles.",
      "+Plan a trip~Mira’s pick for book lovers>Profile",
      "1Next · Fern Observatory~14 min walk>Viewpoint",
      "!Log a return visit>Revisit",
    ],
    [
      "Viewpoint",
      "Fern Observatory",
      "Route>Route",
      "P1",
      "%14 min~Walk~North~Ridge~03~Stop",
      ":The last climb opens onto the ferry crossing. Mira recommends coming just before sunset.",
      "+Plan a trip~Mira’s outdoor pick>Profile",
      "=Save place>Saved;Start walk>Active",
      "!Log viewpoint>Summary",
    ],
    [
      "Discover",
      "Discover",
      "Map>World",
      "?Search places and interests>Search",
      "=Coffee>Stop;Culture>Culture;Outdoors>Viewpoint",
      "P1>Mystery",
      "#Take a mystery walk",
      ":Start with a clue. See the destination whenever you want.",
      "3Explore with friends~Plan an afternoon together>Adventure",
      "!Get my first clue>Mystery",
    ],
    [
      "Culture",
      "Culture",
      "Discover>Discover",
      "?Books, galleries, museums>Search",
      "G32",
      "#Around the quay",
      "3Quay Print House~12 minutes · Printmaking>Gallery",
      "2Alder Books~7 minutes · Mira’s pick>Bookshop",
      "+Explore the past~See this district through Lens>Lens",
      "!Plan a culture walk>Adventure",
    ],
    [
      "Gallery",
      "Quay Print House",
      "Culture>Culture",
      "P3",
      "#Inside a former workshop",
      ":A rotating collection of local prints, a reading room and a studio overlooking Museum Row.",
      "%12 min~Walk~Art~Interest~Solo~Good for",
      "=Save>Saved;Recommend>Rating",
      "!Plan a visit>Adventure",
    ],
    [
      "Mystery",
      "Mystery walk",
      "Exit>Discover",
      "H1",
      "#Follow the harbor uphill",
      ":Look for a clearing where the ferries appear small enough to hold in your hand.",
      "%14 min~On foot~1~Stop~Hills~Terrain",
      "+Another clue~Skip this destination>Second clue",
      "!Reveal destination>Reveal",
    ],
    [
      "Second clue",
      "Mystery walk",
      "Exit>Discover",
      "H2",
      "#Look beneath the stairs",
      ":On a narrow street near the quay, a shopkeeper keeps tiny guides to the coast on the lowest shelf.",
      "%7 min~On foot~1~Stop~Indoor~Setting",
      "+Back to the ridge~Change destination>Mystery",
      "!Reveal the bookshop>Bookshop",
    ],
    [
      "Reveal",
      "Your destination",
      "Skip>Second clue",
      "P1",
      "#Fern Observatory",
      ":North Ridge · Across the water from the ferry landing.",
      "1See the viewpoint~Mira’s photos and recommendation>Viewpoint",
      "=Another clue>Second clue;End walk>Discover",
      "!Choose this outing>Active",
    ],
    [
      "Log",
      "Log a visit",
      "Private>Privacy",
      "?Search by place or street>Search",
      ":Only you can see a quick log. Tap the place you visited.",
      "0Harbor Coffee~Ferry Lane · 40 m>Receipt",
      "2Alder Books~Quay Street · Revisit>Revisit",
      "1Fern Observatory~North Ridge · Viewpoint>Summary",
      "#Out with friends?",
      "+Build an outing~Connect stops, photos and a path>Compose",
      "!Start a walking session>Tracking",
    ],
    [
      "Search",
      "Find a place",
      "Cancel>Log",
      "?Alder>Search",
      "2Alder Books~Quay Street · North Harbor>Revisit",
      "+Search another area~Check a different neighborhood>No results",
      "#Recent places",
      "0Harbor Coffee~Ferry Lane>Receipt",
      "3Quay Print House~Museum Row>Gallery",
      "!Use nearby places>Loading",
    ],
    [
      "Receipt",
      "Visit saved",
      "Done>Activity",
      "P0",
      "#Harbor Coffee",
      ":Ferry Lane · Today · Only you",
      "%1~Visit~3~Places~1~City",
      "+Would you go back?~Add a personal recommendation>Rating",
      "=My map>World;History>History",
      "!Done>Activity",
    ],
    [
      "Revisit",
      "Welcome back",
      "Done>Passport",
      "H2",
      "#Alder Books",
      "%2~Visits~1~Place~7 wk~Since last",
      ":Your first visit was in October. Both afternoons are in your history.",
      "2Open the bookshop~Quay Street>Bookshop",
      "!View both visits>History",
    ],
    [
      "Rating",
      "Your take",
      "Skip>Receipt",
      "0Harbor Coffee~Private · You can change this later>Stop",
      "#How far would you go back?",
      ":Think about what you’d tell a friend with a free afternoon.",
      "+Plan a trip~I’d build a day around it>Favorites",
      "+Worth a detour~I’d go out of my way>History",
      "+If nearby~I’d stop in if I passed it>History",
      "+Once was enough~I’d try somewhere else>History",
      "!Keep unrated>Receipt",
    ],
    [
      "Compose",
      "New outing",
      "Review>Preview",
      "?Harbor with friends>Order",
      "M>Order",
      "0Harbor Coffee~Add a photo or note>Memory",
      "2Alder Books~Edit memory>Book memory",
      "1Fern Observatory~Change stop order>Order",
      "=Record path>Tracking;Edit stops>Order",
      "!Review sharing>Preview",
    ],
    [
      "Order",
      "Edit stops",
      "Done>Compose",
      "M>Route preview",
      "#Walking order",
      "0First · Harbor Coffee~Ferry Lane>Memory",
      "2Second · Alder Books~Quay Street>Book memory",
      "1Last · Fern Observatory~North Ridge>Viewpoint",
      "+Add another stop~Search nearby>Search",
      "!Keep this order>Compose",
    ],
    [
      "Memory",
      "Stop memory",
      "Done>Compose",
      "H0>Photo",
      "#Harbor Coffee",
      ":Slow morning with the crew. Save the window seat.",
      "+Change photograph~Choose from your recent photos>Photo",
      "+Worth a detour~Edit your shared recommendation>Stop rating",
      "!Save stop memory>Compose",
    ],
    [
      "Photo",
      "Recent photos",
      "Cancel>Memory",
      "P0>Memory",
      "G23",
      ":Tap the café photo to use it, or select the bookshelves for your next stop.",
      "2Alder Books~Use this photograph>Book memory",
      "!Use selected photo>Memory",
    ],
    [
      "Book memory",
      "Second stop",
      "Done>Compose",
      "P2",
      "#Alder Books",
      ":Picked up a field guide for the next walk. The pocket edition fits in a jacket.",
      "+Plan a trip~Shared with this stop>Stop rating",
      "=Photo>Photo;Review>Preview",
      "!Save memory>Compose",
    ],
    [
      "Stop rating",
      "Recommend",
      "Cancel>Memory",
      "H0",
      "#What would you tell friends?",
      ":Your choice appears next to this stop on the shared walk.",
      "+Plan a trip~Make this the main event>Memory",
      "+Worth a detour~Go a few blocks out of your way>Memory",
      "+If nearby~Stop when you pass>Memory",
      "+Once was enough~Try a different spot>Memory",
    ],
    [
      "Preview",
      "Review outing",
      "Edit>Compose",
      "+Accepted friends~Change audience>Privacy",
      "M>Order",
      "0Harbor Coffee~Photo · Caption · Worth a detour>Memory",
      "2Alder Books~Photo · Caption · Plan a trip>Book memory",
      "1Fern Observatory~Public venue · Path included>Order",
      "=Keep private>Passport;Edit route>Compose",
      "!Share with friends>Published",
    ],
    [
      "Published",
      "Shared outing",
      "Activity>Activity",
      "#Harbor with friends",
      "@You~Accepted friends · Just now>Passport",
      "M>Route",
      "G02",
      ":Your friends can save this walk and explore the three stops.",
      "+Change visibility~Make private or remove>Privacy",
      "!Return to activity>Activity",
    ],
    [
      "World",
      "My world",
      "Filters>Filters",
      "=Map>World;List>History;Saved>Saved",
      "W>Territory",
      "#North Harbor",
      "0Harbor Coffee~Worth a detour · Ferry Lane>Stop",
      "2Alder Books~Plan a trip · Quay Street>Bookshop",
      "!Explore this district>Territory",
    ],
    [
      "Filters",
      "Map filters",
      "Reset>World",
      "H1",
      "#Show on my map",
      "=Visited>History;Saved>Saved",
      "+North Harbor~City and region>Territory",
      "+Culture and coffee~Interests>Culture",
      "+This month~Timeline>History",
      "!Show three places>World",
    ],
    [
      "Saved",
      "Want to go",
      "Map>World",
      "#Saved routes",
      "M>Route",
      "+Mira’s harbor walk~3 stops · 2.4 km>Route",
      "#Individual places",
      "0Harbor Coffee~Ferry Lane>Stop",
      "3Quay Print House~Museum Row>Gallery",
      "!Plan an outing>Adventure",
    ],
    [
      "Passport",
      "Passport",
      "Settings>Settings",
      "@Alex Rivera~@harborwalker · North Harbor>Identity",
      "%3~Places~4~Visits~1~City",
      "G21",
      "+My visit history~Four memories>History",
      "+Collections and stamps~Three shelves>Collections",
      "+Friends~See requests and profiles>Friends",
      "!Open my year in places>Year in places",
    ],
    [
      "History",
      "Visit history",
      "Map>World",
      "?Search the ledger>Search",
      "#This weekend",
      "0Harbor Coffee~Saturday · Only me · Worth a detour>Stop",
      "2Alder Books~Saturday · Second visit>Revisit",
      "1Fern Observatory~Saturday · North Ridge>Viewpoint",
      "#October",
      "2Alder Books~First visit · Quay Street>Bookshop",
      "!Manage visit privacy>Privacy",
    ],
    [
      "Collections",
      "Collections",
      "Passport>Passport",
      "P2>Favorites",
      "#North Harbor collections",
      "2Bookshops to return to~1 place>Favorites",
      "0Coffee counters~1 place>Saved",
      "1Walks by the water~1 route>Route",
      "!See my exploration profile>Identity",
    ],
    [
      "Favorites",
      "Worth the trip",
      "Passport>Passport",
      "G21",
      "#Places I’d plan around",
      "2Alder Books~Quay Street · Two visits>Bookshop",
      "1Fern Observatory~North Ridge · Sunset walk>Viewpoint",
      "+My place recommendations~Edit a recommendation>Rating",
      "!View all visits>History",
    ],
    [
      "Friends",
      "Friends",
      "Find>People search",
      "?Find by username>People search",
      "#Requests",
      "@Sam Rivera~Wants to connect>Accepted",
      "=Accept>Accepted;Review>Trust",
      "#My circle",
      "@Mira Chen~Shared a harbor walk>Profile",
      "+Invite by username~Find someone you know>People search",
      "!See shared walks>Activity",
    ],
    [
      "Profile",
      "Mira Chen",
      "Friends>Friends",
      "@Mira Chen~@mirawalks · Friends>Trust",
      "G02",
      "#Recent outings",
      "M>Route",
      "+A slow harbor morning~Three stops · Saturday>Route",
      "!Manage connection>Trust",
    ],
    [
      "Welcome",
      "Odyssey",
      "",
      "P1",
      "#Go live. We’ll keep track.",
      ":Remember where you went, what you loved and who put it on your map.",
      "G02",
      "=I have an account>Sign in",
      "!Create my passport>Account",
    ],
    [
      "Account",
      "Create account",
      "Back>Welcome",
      "#Make it yours",
      ":Your friends can find you by your exact username.",
      "?Alex Rivera>Account",
      "?@harborwalker>Account",
      "?alex@example.com>Account",
      "?••••••••••>Account",
      "=Already registered? Sign in>Sign in",
      "!Choose interests>Interests",
    ],
    [
      "Sign in",
      "Sign in",
      "Back>Welcome",
      "H1",
      "#Welcome back",
      "?alex@example.com>Sign in",
      "?••••••••••>Sign in",
      "+New to Odyssey?~Create an account>Account",
      "!Open my passport>Activity",
    ],
    [
      "Interests",
      "Your interests",
      "Skip>Permission",
      "#What draws you out?",
      ":Choose where to start. You can always change your mind.",
      "G32",
      "3Art and culture~Galleries, bookstores, studios>Permission",
      "1Outdoors~Waterfronts and scenic walks>Permission",
      "0Food and coffee~Bakeries and cafés>Permission",
      "!Continue>Permission",
    ],
    [
      "Permission",
      "Nearby places",
      "Skip>Denied",
      "M",
      "#Find the right stop faster",
      ":Your location suggests nearby venues while you use Odyssey. Each visit starts private.",
      "+Search manually~Keep location off>Denied",
      "!Allow while using Odyssey>First visit",
    ],
    [
      "First visit",
      "Welcome, Alex",
      "Friends>People search",
      "H1",
      "#A first place to remember",
      ":Start with somewhere familiar, or choose a new spot to explore.",
      "=Explore solo>Discover;Find friends>Empty feed",
      "+My empty map~See where visits will appear>Empty world",
      "!Log my first place>Log",
    ],
    [
      "Adventure",
      "Plan an outing",
      "Discover>Discover",
      "G10",
      "#A free afternoon",
      "+45 minutes~Walking · North Harbor>Route preview",
      "+Coffee and culture~Change interests>Interests",
      "+Surprise me~Reveal one clue at a time>Mystery",
      "=Free roam>Tracking;Saved places>Saved",
      "!Preview suggested walk>Route preview",
    ],
    [
      "Route preview",
      "Suggested walk",
      "Edit>Order",
      "M>World",
      "%45 min~Budget~2.4 km~Walk~3~Stops",
      "0Harbor Coffee~Start on Ferry Lane>Stop",
      "2Alder Books~Browse the local shelf>Bookshop",
      "1Fern Observatory~Finish at the ridge>Viewpoint",
      "!Start walk>Active",
    ],
    [
      "Active",
      "On foot",
      "End>Summary",
      "W>World",
      "%22:16~Elapsed~1.6 km~Distance~2 of 3~Stops",
      "1Next · Fern Observatory~North Ridge · 8 min left>Viewpoint",
      "=Pause>Paused;Log place>Log",
      "!Finish outing>Summary",
    ],
    [
      "Tracking",
      "Path recording",
      "Cancel>Compose",
      "M",
      "#Record your walk?",
      ":While the app is open, Odyssey adds your path to this private draft. Review the path before sharing it.",
      "+Use stops only~Skip location recording>Compose",
      "!Begin recording>Active",
    ],
    [
      "Paused",
      "Walk paused",
      "Finish>Summary",
      "M",
      "%22:16~Paused at~1.6 km~Covered~2~Visits",
      "#Take a moment",
      ":Your route is on hold. The two stops are saved in your draft.",
      "+End here~Review the outing>Summary",
      "!Resume recording>Active",
    ],
    [
      "Summary",
      "Walk complete",
      "Done>Passport",
      "#A morning well spent",
      "%46 min~Time~2.4 km~Walk~3~Stops",
      "M>Order",
      "G02",
      "=Add photos>Memory;Keep private>Passport",
      "!Review and share>Preview",
    ],
    [
      "Settings",
      "Settings",
      "Passport>Passport",
      "@Alex Rivera~@harborwalker>Identity",
      "#Account",
      "+Privacy and history~Only me by default>Privacy",
      "+Connections~Manage blocks and reports>Trust",
      "+Offline queue~One pending visit>Offline",
      "+Sign out~Return to sign in>Sign in",
      "+Delete account~Review data removal>Delete account",
    ],
    [
      "Privacy",
      "Privacy",
      "Settings>Settings",
      "#Who can see this?",
      "0Harbor Coffee~Ferry Lane · Latest visit>History",
      "+Only me~Save in my private history>Passport",
      "+Accepted friends~Review exactly what will appear>Preview",
      ":You can share this later, after leaving the place.",
      "+Delete discovery~Remove from your history>Delete visit",
      "!Keep private>Passport",
    ],
    [
      "Offline",
      "Pending visits",
      "Close>Passport",
      "#Saved on this device",
      "0Harbor Coffee~Waiting for a connection>Sync failure",
      ":Your visit is in your private queue. Odyssey will retry when your connection returns.",
      "+Offline map~Browse saved places>Partial connectivity",
      "+Session expired~Sign in to resume>Expired",
      "!Retry sync>Receipt",
    ],
    [
      "Trust",
      "Connection",
      "Friends>Friends",
      "@Mira Chen~@mirawalks>Profile",
      "#Manage access",
      "+Remove friendship~End access to shared walks>Friends",
      "+Block Mira~Hide activity in both directions>Blocked",
      "+Report profile~Send a private report>Report",
      "!Keep connection>Profile",
    ],
    [
      "Territory",
      "Harbor district",
      "City>World",
      "W>World",
      "%3~Venues~1~District~4~Visits",
      "+October to today~Explore by date>History",
      "+Look back in time~Open Lens>Lens",
      "!Return to city map>World",
    ],
    [
      "Identity",
      "My interests",
      "Passport>Passport",
      "#A bookshop regular",
      "H2",
      ":Your return to Alder Books makes culture your most frequent category.",
      "%2~Culture~1~Café~1~Outside",
      "+My first city~View milestone>Milestone",
      "!Explore favorites>Favorites",
    ],
    [
      "Milestone",
      "City stamp",
      "Done>Passport",
      "P1",
      "#North Harbor",
      ":Your first city stamp brings together a coffee counter, a bookshop and a lookout.",
      "G02",
      "=Keep private>Passport;My year>Year in places",
      "!Review sharing>Preview",
    ],
    [
      "Cheers",
      "Appreciated",
      "Activity>Activity",
      "@Mira Chen~Your appreciation was delivered>Profile",
      "M>Route",
      "#A slow harbor morning",
      ":Mira can see your acknowledgement. Save the walk if you’d like to try it yourself.",
      "!Save walk>Saved",
    ],
    [
      "Accepted",
      "Connected",
      "Friends>Friends",
      "@Sam Rivera~You’re now friends>Friends",
      "#Your circle grew",
      ":Sam can see outings you share with accepted friends. Private discoveries stay in your passport.",
      "+Review visibility~Manage sharing>Privacy",
      "!See friend activity>Activity",
    ],
    [
      "People search",
      "Find friends",
      "Cancel>Friends",
      "?@mirawalks>People search",
      "#Matching profile",
      "@Mira Chen~@mirawalks · North Harbor>Profile",
      "+Send request~Ask to connect>Requested",
      ":Profiles appear here when people allow exact username lookup.",
      "!View my friends>Friends",
    ],
    [
      "Requested",
      "Request sent",
      "Close>Friends",
      "@Mira Chen~Waiting for a reply>Profile",
      ":You’ll see each other’s shared walks after acceptance.",
      "+Review requests~Manage incoming connections>Friends",
      "!Continue exploring>Discover",
    ],
    [
      "Blocked",
      "Account blocked",
      "Settings>Settings",
      "#Connection removed",
      "@Mira Chen~Blocked account>Trust",
      ":Your shared visits are hidden from each other. You can manage this connection in Settings.",
      "!Return to friends>Friends",
    ],
    [
      "Report",
      "Report received",
      "Close>Friends",
      "#Thanks for telling us",
      ":Your private report about this profile is waiting for review. You can also block this account now.",
      "+Block profile~Hide shared activity>Blocked",
      "!Back to settings>Settings",
    ],
    [
      "Denied",
      "Location off",
      "Close>Discover",
      "?Search a place or street>Search",
      "#Search still works",
      ":Enter a name or neighborhood to find the right place without using location.",
      "2Alder Books~Recent search>Bookshop",
      "+Location preferences~Review access>Permission",
      "!Search manually>Search",
    ],
    [
      "No results",
      "Search",
      "Cancel>Log",
      "?Alder Pier Road>Search",
      "#No matches nearby",
      ":Try a shorter name or check the neighborhood.",
      "2Did you mean Alder Books?~Quay Street · North Harbor>Bookshop",
      "+Browse by interest~Find another stop>Discover",
      "!Edit search>Search",
    ],
    [
      "Sync failure",
      "Sync interrupted",
      "Queue>Offline",
      "#Still on this phone",
      "0Harbor Coffee~One pending visit · Only me>Offline",
      ":The server hasn’t confirmed your visit. Retrying keeps the same entry.",
      "+Sign in again~Restore an expired session>Expired",
      "!Try again>Receipt",
    ],
    [
      "Delete visit",
      "Remove visit",
      "Cancel>Privacy",
      "H0",
      "#Delete this visit?",
      ":Harbor Coffee will disappear from your history and shared activity. Your saved places are separate.",
      "+Keep this visit~Return to privacy>Privacy",
      "!Delete visit>History",
    ],
    [
      "Delete account",
      "Close account",
      "Cancel>Settings",
      "#Delete your account?",
      "@Alex Rivera~@harborwalker>Passport",
      ":This removes your places, private visits, shared walks and friendships. The deletion is permanent.",
      "+Keep my account~Go back to settings>Settings",
      "!Confirm deletion>Welcome",
    ],
    [
      "Loading",
      "Nearby places",
      "Search>Search",
      "?Search while places load>Search",
      "#Locating nearby venues…",
      ":Keep searching by name if your connection is slow.",
      "+Location unavailable~Try manual lookup>Denied",
      "+Lookup failed~Connection recovery>API failure",
      "!Show nearby matches>Log",
    ],
    [
      "Expired",
      "Session expired",
      "Close>Offline",
      "#Sign in to continue",
      ":Your pending visits stay on this device until the same account signs in again.",
      "0Harbor Coffee~Waiting to sync>Offline",
      "!Sign in>Sign in",
    ],
    [
      "API failure",
      "Lookup unavailable",
      "Close>Discover",
      "#Nearby search failed",
      ":Open a saved destination or try nearby search again.",
      "2Alder Books~Saved on your phone>Bookshop",
      "+Want to go~Browse saved places>Saved",
      "!Retry lookup>Loading",
    ],
    [
      "Partial connectivity",
      "Offline map",
      "Queue>Offline",
      "W>Territory",
      "#Saved on this phone",
      ":The most recent map is available. New suggestions need a connection.",
      "0Harbor Coffee~Saved on device>Saved",
      "!Open saved list>Saved",
    ],
    [
      "Empty world",
      "My world",
      "Discover>Discover",
      "H1",
      "#Where will you begin?",
      ":The first place you log becomes the first marker on your personal map.",
      "+Explore nearby~Choose an interest>Discover",
      "!Log a place>Log",
    ],
    [
      "Empty feed",
      "Activity",
      "Friends>Friends",
      "#Bring a friend along",
      ":See shared outings when you add a friend. Meanwhile your own visits are ready in Passport.",
      "G12",
      "+Explore on your own~Browse nearby places>Discover",
      "!Find a friend>People search",
    ],
    [
      "Lens",
      "Lens",
      "Close>Territory",
      "P1",
      "#The harbor through time",
      ":Explore a concept for comparing your saved view with the present-day waterfront.",
      "=District>Territory;Today>World",
      "!Explore nearby>Discover",
    ],
    [
      "Year in places",
      "Your year",
      "Passport>Passport",
      "#North Harbor, remembered",
      "G21",
      "%4~Visits~3~Places~1~City",
      "0A morning at the ferry~First coffee discovery>Stop",
      "2A return to Alder Books~Your most visited place>Bookshop",
      "!Open the year on my map>World",
    ],
  ];
  const groups = [
    [
      "A shared morning",
      ["Activity", "Route", "Stop", "Bookshop", "Viewpoint", "Cheers", "Saved"],
    ],
    [
      "Log and remember",
      [
        "Log",
        "Search",
        "Receipt",
        "Rating",
        "Revisit",
        "Compose",
        "Order",
        "Memory",
        "Photo",
        "Book memory",
        "Stop rating",
        "Preview",
        "Published",
      ],
    ],
    [
      "Choose an outing",
      [
        "Discover",
        "Culture",
        "Gallery",
        "Mystery",
        "Second clue",
        "Reveal",
        "Adventure",
        "Route preview",
        "Tracking",
        "Active",
        "Paused",
        "Summary",
      ],
    ],
    [
      "Explore your archive",
      [
        "World",
        "Filters",
        "Territory",
        "Passport",
        "History",
        "Collections",
        "Favorites",
        "Identity",
        "Milestone",
        "Year in places",
        "Lens",
      ],
    ],
    [
      "Start and connect",
      [
        "Welcome",
        "Account",
        "Sign in",
        "Interests",
        "Permission",
        "First visit",
        "Empty world",
        "Empty feed",
        "Friends",
        "People search",
        "Requested",
        "Accepted",
        "Profile",
      ],
    ],
    [
      "Account and recovery",
      [
        "Settings",
        "Privacy",
        "Trust",
        "Blocked",
        "Report",
        "Delete visit",
        "Delete account",
        "Offline",
        "Sync failure",
        "Denied",
        "No results",
        "Loading",
        "Expired",
        "API failure",
        "Partial connectivity",
      ],
    ],
  ];
  const pg = await figma.getNodeByIdAsync("15:2885");
  if (!pg) throw Error("Open the Odyssey design file.");
  await figma.setCurrentPageAsync(pg);
  const page = figma.currentPage;
  const colors = {
    paper: "#ffffff",
    ink: "#201d30",
    muted: "#655f70",
    accent: "#984f41",
    soft: "#e3eade",
    white: "#ffffff",
  };
  function fill(h) {
    return [
      {
        type: "SOLID",
        color: {
          r: parseInt(h.slice(1, 3), 16) / 255,
          g: parseInt(h.slice(3, 5), 16) / 255,
          b: parseInt(h.slice(5, 7), 16) / 255,
        },
      },
    ];
  }
  const fonts = await figma.listAvailableFontsAsync();
  const font = (weight) => {
    const f =
      fonts.find(
        (x) =>
          x.fontName.family === "Helvetica Neue" && x.fontName.style === weight,
      ) ||
      fonts.find(
        (x) => x.fontName.family === "Inter" && x.fontName.style === weight,
      );
    return f.fontName;
  };
  const regular = font("Regular"),
    bold = font("Bold");
  await Promise.all([figma.loadFontAsync(regular), figma.loadFontAsync(bold)]);
  function label(p, s, x, y, size, color, heavy = false, w = 342) {
    const t = figma.createText();
    p.appendChild(t);
    t.fontName = heavy ? bold : regular;
    t.fontSize = size;
    t.characters = s;
    t.fills = fill(color);
    t.resize(w, t.height);
    t.textAutoResize = "HEIGHT";
    t.x = x;
    t.y = y;
    t.name = s;
    return t;
  }
  function box(p, name, x, y, w, h, c, rad = 0) {
    const n = figma.createFrame();
    p.appendChild(n);
    n.name = name;
    n.resize(w, h);
    n.x = x;
    n.y = y;
    n.fills = fill(c);
    n.cornerRadius = rad;
    return n;
  }
  const ink = "#191921",
    gray = "#696879",
    ocean = "#3049BD",
    cloud = "#F3F4F8",
    rose = "#F95940",
    white = "#ffffff",
    photoHashes = [
      "7879eb67f17c42206e54797d777842e428222a41",
      "149c0237f99c65d5ca9ba7dc46f9b3c075885979",
      "48bcc0d155e893e7c0f76f2074b4bf859879e45e",
      "9daebdc674a3a88d574be5459592a198a2c5c806",
      "1e8d75916777734ffd0fd6d562e645a119e88e19",
      "bc111d29b84a3d03635dfc4371e0e3a3b70daa32",
      "cb779dee5571614fe320fb128376d57014cbf3ca",
      "987ebedb8fc131a96c8a00dfddd59910d185e370",
    ];
  function t(f, s, x, y, z = 15, b = false, w = 350, c = ink) {
    const n = label(f, s, x, y, z, c, b, w);
    n.letterSpacing = { unit: "PERCENT", value: z >= 22 ? -3 : -1 };
    return n;
  }
  function center(f, s, x, y, w, z, c) {
    const n = t(f, s, x, y, z, true, w, c);
    n.textAlignHorizontal = "CENTER";
    return n;
  }
  function img(f, i, x, y, w, h, r = 10) {
    let n = box(f, "Photography", x, y, w, h, white, r);
    n.fills = [{ type: "IMAGE", imageHash: photoHashes[i], scaleMode: "FILL" }];
    return n;
  }
  function rule(f, y) {
    box(f, "Hairline", 20, y, 350, 1, "#eaebef");
  }
  const refs = {
      Activity: "15:2991",
      Route: "15:2992",
      Stop: "15:2993",
      Bookshop: "15:2994",
      Viewpoint: "15:2995",
      Discover: "15:2996",
      Culture: "15:2997",
      Gallery: "15:2998",
      Mystery: "15:2999",
      "Second clue": "15:3000",
      Reveal: "15:3001",
      Log: "15:3002",
      Search: "15:3003",
      Receipt: "15:3004",
      Revisit: "15:3005",
      Rating: "15:3006",
      Compose: "15:3007",
      Order: "15:3008",
      Memory: "15:3009",
      Photo: "15:3010",
      "Book memory": "15:3011",
      "Stop rating": "15:3012",
      Preview: "15:3013",
      Published: "15:3014",
      World: "15:3015",
      Filters: "15:3016",
      Saved: "15:3017",
      Passport: "15:3018",
      History: "15:3019",
      Collections: "15:3020",
      Favorites: "15:3021",
      Friends: "15:3022",
      Profile: "15:3023",
      Welcome: "15:3024",
      Account: "15:3025",
      "Sign in": "15:3026",
      Interests: "15:3027",
      Permission: "15:3028",
      "First visit": "15:3029",
      Adventure: "15:3030",
      "Route preview": "15:3031",
      Active: "15:3032",
      Tracking: "15:3033",
      Paused: "15:3034",
      Summary: "15:3035",
      Settings: "15:3036",
      Privacy: "15:3037",
      Offline: "15:3038",
      Trust: "15:3039",
      Territory: "15:3040",
      Identity: "15:3041",
      Milestone: "15:3042",
      Cheers: "15:3043",
      Accepted: "15:3044",
      "People search": "15:3045",
      Requested: "15:3046",
      Blocked: "15:3047",
      Report: "15:3048",
      Denied: "15:3049",
      "No results": "15:3050",
      "Sync failure": "15:3051",
      "Delete visit": "15:3052",
      "Delete account": "15:3053",
      Loading: "15:3054",
      Expired: "15:3055",
      "API failure": "15:3056",
      "Partial connectivity": "15:3057",
      "Empty world": "15:3058",
      "Empty feed": "15:3059",
      Lens: "15:3060",
      "Year in places": "15:3061",
    },
    dock = await figma.getNodeByIdAsync("15:2890"),
    cart = await figma.getNodeByIdAsync("15:2913");
  const actions = [],
    report = [];
  let f, k;
  function go(n, to) {
    if (to && to !== k) {
      if (!refs[to]) throw Error(to);
      actions.push([n, to]);
    }
    return n;
  }
  function map(x, y, w, h, to) {
    const mask = box(f, "Map viewport", x, y, w, h, white, 12);
    mask.clipsContent = true;
    const n = cart.createInstance();
    mask.appendChild(n);
    const scale = Math.max(w / 360, h / 200);
    n.rescale(scale);
    n.x = (w - n.width) / 2;
    n.y = (h - n.height) / 2;
    return go(mask, to);
  }
  function button(s, to, y = 690) {
    let n = box(f, s, 20, y, 350, 50, ocean, 14);
    center(n, s, 0, 15, 350, 16, white);
    go(n, to);
  }
  function photo(i, x, y, w, h, to) {
    return go(img(f, i, x, y, w, h), to);
  }
  function author(s, sub, y, to) {
    const n = box(f, s, 20, y, 350, 46, white);
    img(n, s.startsWith("Mira") ? 4 : 5, 0, 1, 44, 44, 22);
    t(n, s, 56, 3, 16, true, 282);
    t(n, sub, 56, 25, 12, false, 285, gray);
    go(n, to);
  }
  function row(s, sub, y, to, i) {
    const n = box(f, s, 20, y, 350, 65, white);
    const x = i >= 0 ? 66 : 0;
    if (i >= 0) img(n, i, 0, 4, 54, 54, 9);
    t(n, s, x, 10, 16, true, 326 - x);
    t(n, sub, x, 33, 13, false, 328 - x, gray);
    t(n, "›", 332, 15, 21, false, 17, gray);
    go(n, to);
  }
  function tabs(arr, y) {
    const w = (350 - 8 * (arr.length - 1)) / arr.length;
    arr.forEach(([s, to], i) => {
      const n = box(
        f,
        s,
        20 + (w + 8) * i,
        y,
        w,
        42,
        i ? cloud : "#e8edff",
        12,
      );
      center(n, s, 2, 12, w - 4, 13, i ? ink : ocean);
      go(n, to);
    });
  }
  function stats(arr, y) {
    for (let j = 0; j < 3; j++) {
      t(f, arr[j * 2 + 1], 20 + j * 119, y, 12, false, 115, gray);
      t(f, arr[2 * j], 20 + j * 119, y + 19, 22, true, 117);
    }
  }
  function header(title, right) {
    t(f, "9:41", 28, 14, 14, true, 60);
    box(f, "Camera", 141, 9, 108, 28, "#101014", 15);
    t(f, "5G   ▰", 311, 15, 12, true, 61);
    t(f, title, 20, 55, title.length > 18 ? 21 : 26, true, right ? 270 : 350);
    if (right) {
      const [s, d] = right.split(">");
      const n = box(f, s, 292, 49, 82, 45, white);
      center(n, s, 0, 13, 82, 13, ocean);
      go(n, d);
    }
  }
  function finish() {
    const n = dock.createInstance();
    f.appendChild(n);
    n.x = 0;
    n.y = 760;
    rule(f, 759);
    const idx = ["Activity", "Discover", "Log", "World", "Passport"].indexOf(k);
    if (idx >= 0) box(f, "Active tab", idx * 78 + 21, 759, 36, 3, ocean, 1);
    report.push([k, f.id]);
  }
  if (!pg || !dock || !cart || pg.name !== "Odyssey • Outings")
    throw Error("Open Odyssey • Outings in the original design file.");
  const frames = await Promise.all(
    Object.values(refs).map((id) => figma.getNodeByIdAsync(id)),
  );
  if (frames.some((f) => !f || f.parent.id !== pg.id))
    throw Error("Missing original mobile frames.");
  for (const [name, title, right, ...parts] of rows) {
    k = name;
    f = await figma.getNodeByIdAsync(refs[k]);
    if (!f || f.type !== "FRAME") throw Error(k);
    for (const child of [...f.children]) child.remove();
    header(title, right);
    if (k === "Activity" || k === "Cheers") {
      tabs(
        [
          ["Following", "Activity"],
          ["My outings", "History"],
          ["Saved", "Saved"],
        ],
        101,
      );
      author(
        "Mira Chen",
        "Saturday at 9:14 am  ·  North Harbor",
        163,
        "Profile",
      );
      t(f, "Coffee to the coast", 20, 225, 26, true);
      stats(["2.4 km", "Distance", "46 min", "Walking", "3", "Stops"], 267);
      photo(6, 20, 327, 215, 208, "Stop");
      photo(2, 240, 327, 130, 101, "Bookshop");
      photo(1, 240, 433, 130, 102, "Viewpoint");
      t(
        f,
        "The pocket field guide came in handy on the ridge. We even spotted a heron.",
        20,
        549,
        15,
        false,
        350,
      );
      map(20, 606, 96, 58, "Route");
      go(t(f, "View walk     ›", 130, 614, 16, true, 220), "Route");
      t(f, "Harbor Coffee to Fern Observatory", 130, 638, 12, false, 235, gray);
      rule(f, 680);
      tabs(
        [
          [k === "Cheers" ? "Appreciated ✓" : "Appreciate", "Cheers"],
          ["Save walk", "Saved"],
          ["Stops", "Route"],
        ],
        695,
      );
    } else if (k === "Route") {
      author("Mira Chen", "Shared with friends  ·  Saturday", 109, "Profile");
      map(12, 172, 366, 206, "World");
      stats(["2.4 km", "Distance", "46 min", "Time", "3", "Stops"], 397);
      rule(f, 456);
      row(
        "Harbor Coffee",
        "01    Ferry Lane   ·   Worth a detour",
        467,
        "Stop",
        6,
      );
      row(
        "Alder Books",
        "02    Quay Street   ·   Plan a trip",
        535,
        "Bookshop",
        2,
      );
      row(
        "Fern Observatory",
        "03    North Ridge   ·   Plan a trip",
        603,
        "Viewpoint",
        1,
      );
      button("Save this walk", "Saved");
    } else if (["Stop", "Bookshop", "Viewpoint", "Gallery"].includes(k)) {
      const j = ["Stop", "Bookshop", "Viewpoint", "Gallery"].indexOf(k);
      photo([6, 2, 1, 3][j], 0, 107, 390, 266, "Route");
      t(
        f,
        [
          "Ferry Lane  ·  Coffee",
          "Quay Street  ·  Books",
          "North Ridge  ·  Outdoors",
          "Museum Row  ·  Art",
        ][j],
        20,
        393,
        14,
        true,
        350,
        ocean,
      );
      author(
        "Mira Chen",
        j === 0 ? "Worth a detour" : "Plan a trip",
        437,
        "Profile",
      );
      t(
        f,
        [
          "Split a cardamom bun before heading uphill. Take the window seat if you can.",
          "I found a field guide on the bottom shelf. The owner marked the best lookout on our map.",
          "The last climb opens onto the ferry crossing. Bring binoculars for the herons.",
          "The workshop still runs a hand press. We took home two little harbor prints.",
        ][j],
        20,
        502,
        17,
        false,
        350,
      );
      tabs(
        [
          ["Save place", "Saved"],
          ["My take", "Rating"],
          ["View map", "World"],
        ],
        609,
      );
      button(
        j === 1 ? "Log a return visit" : "Log my visit",
        j === 1 ? "Revisit" : "Receipt",
      );
    } else if (k === "Discover") {
      const search = box(f, "Search", 20, 103, 350, 44, cloud, 12);
      t(search, "Find a place or activity", 16, 12, 15, false, 308, gray);
      go(search, "Search");
      tabs(
        [
          ["Culture", "Culture"],
          ["Coffee", "Stop"],
          ["Outdoors", "Viewpoint"],
        ],
        161,
      );
      t(f, "Choose your afternoon", 20, 232, 21, true);
      photo(7, 20, 275, 350, 170, "Mystery");
      go(t(f, "Mystery walk   ↗", 20, 459, 19, true), "Mystery");
      t(
        f,
        "14 minutes away   ·   Start with a clue",
        20,
        488,
        13,
        false,
        350,
        gray,
      );
      row(
        "Plan with friends",
        "Set your time, interests and route",
        527,
        "Adventure",
        3,
      );
      row(
        "Mira’s bookshop pick",
        "Alder Books   ·   7 min walk",
        600,
        "Bookshop",
        2,
      );
      button("Show nearby places on map", "World");
    } else if (k === "Rating" || k === "Stop rating") {
      row(
        "Harbor Coffee",
        k === "Rating"
          ? "Private recommendation"
          : "Visible with your shared stop",
        106,
        "Stop",
        6,
      );
      t(f, "How far would you go back?", 20, 201, 26, true, 345);
      t(
        f,
        "Imagine a friend has a free afternoon here.",
        20,
        277,
        14,
        false,
        350,
        gray,
      );
      const opts = [
        ["Once was enough", "I’d try somewhere different."],
        ["If nearby", "I’d stop if I passed it."],
        ["Worth a detour", "I’d change my route for this."],
        ["Plan a trip", "I’d make this the destination."],
      ];
      opts.forEach(([s, sub], i) => {
        const n = box(
          f,
          s,
          20,
          324 + i * 78,
          350,
          70,
          i === 2 ? "#e9eeff" : cloud,
          12,
        );
        for (let b = 0; b < 4; b++)
          box(
            n,
            "Distance marker",
            16 + b * 8,
            37 - b * 5,
            5,
            9 + b * 5,
            b <= i ? ocean : "#c9ccdb",
            2,
          );
        t(n, s, 66, 13, 16, true, 270);
        t(n, sub, 66, 37, 13, false, 273, gray);
        go(n, k === "Rating" ? (i === 3 ? "Favorites" : "History") : "Memory");
      });
      button("Skip for now", k === "Rating" ? "Receipt" : "Memory");
    } else {
      let y = 111;
      const sizes = {
        "#": 48,
        ":": 63,
        "+": 68,
        "@": 61,
        "?": 59,
        "=": 56,
        "%": 66,
        P: 226,
        H: 160,
        G: 147,
        M: 203,
        W: 312,
        "!": 0,
      };
      const nominal = parts.reduce((sum, p) => sum + (sizes[p[0]] ?? 68), 0);
      const budget = parts.some((a) => a[0] === "!") ? 561 : 628;
      const visualCount = parts.filter((a) => "PHGMW".includes(a[0])).length;
      for (const part of parts) {
        const type = part[0],
          body = part.slice(1),
          [v, to] = body.split(">"),
          [s, sub] = v.split("~");
        let h = sizes[type] ?? 68;
        if ("PHGMW".includes(type) && visualCount)
          h += Math.min(78, Math.floor((budget - nominal) / visualCount));
        if (type === "!") {
          button(s, to);
          continue;
        }
        if (type === "=") {
          tabs(
            body.split(";").map((i) => i.split(">")),
            y,
          );
        } else if (type === "#") {
          const n = t(f, s, 20, y, 22, true);
          h = Math.max(h, n.height + 9);
        } else if (type === ":") {
          const n = t(f, s, 20, y, 15, false, 348, gray);
          h = Math.max(n.height + 16, 44);
        } else if (type === "?") {
          const input = box(f, s, 20, y, 350, 46, cloud, 11);
          t(input, s, 14, 13, 15, false, 322, gray);
          go(input, to);
        } else if (type === "@") {
          author(s, sub, y, to);
        } else if (type === "%") {
          stats(v.split("~"), y);
        } else if (type === "M" || type === "W") {
          map(14, y, 362, h - 15, to);
          if (type === "W") {
            const chip = box(f, "Map area", 26, y + 12, 146, 34, white, 9);
            t(chip, "North Harbor", 12, 8, 14, true, 125, ocean);
          }
        } else if (type === "G") {
          photo(
            +v[0],
            20,
            y,
            170,
            h - 14,
            ["Stop", "Viewpoint", "Bookshop", "Gallery"][+v[0]],
          );
          photo(
            +v[1],
            200,
            y,
            170,
            h - 14,
            ["Stop", "Viewpoint", "Bookshop", "Gallery"][+v[1]],
          );
        } else if (type === "P" || type === "H") {
          photo(+v, 20, y, 350, h - 14, to);
        } else {
          row(s, sub, y, to, type === "+" ? -1 : Number(type));
          rule(f, y + 64);
        }
        y += h;
      }
    }
    finish();
  }
  for (const c of dock.children) if (refs[c.name]) actions.push([c, c.name]);
  for (const [node, to] of actions)
    await node.setReactionsAsync([
      {
        trigger: { type: "ON_CLICK" },
        actions: [
          {
            type: "NODE",
            destinationId: refs[to],
            navigation: "NAVIGATE",
            transition: null,
            preserveScrollPosition: false,
          },
        ],
      },
    ]);
  for (const n of [...pg.children])
    if (n.name.startsWith("Journey • ")) n.remove();
  let top = 180;
  for (const [group, names] of groups) {
    const head = t(pg, group, 200, top, 40, true, 1800);
    head.name = "Journey • " + group;
    for (const [j, key] of names.entries()) {
      const screen = frames.find((a) => a.id === refs[key]);
      screen.x = 200 + (j % 5) * 530;
      screen.y = top + 108 + Math.floor(j / 5) * 1030;
      const destinations = [
        ...new Set(
          actions.filter(([n]) => n.parent === screen).map(([, to]) => to),
        ),
      ];
      const note = t(
        pg,
        destinations.join("   /   "),
        screen.x,
        screen.y + 868,
        14,
        true,
        386,
        ocean,
      );
      note.name = "Journey • " + key;
      if (j % 5 !== 4 && names[j + 1] && destinations.includes(names[j + 1])) {
        const arrow = t(
          pg,
          "⟶",
          screen.x + 426,
          screen.y + 410,
          38,
          true,
          85,
          ocean,
        );
        arrow.name = "Journey • Next";
      }
    }
    top += Math.ceil(names.length / 5) * 1030 + 160;
  }
  pg.flowStartingPoints = groups.map(([name, keys]) => ({
    name,
    nodeId: refs[keys[0]],
  }));
  figma.viewport.scrollAndZoomIntoView([frames[0]]);
  return report.length + " screens · " + actions.length + " interactions";
}
build()
  .then((message) => figma.closePlugin(message))
  .catch((error) => figma.closePlugin(error.message));
