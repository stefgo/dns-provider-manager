## [1.2.1](https://github.com/stefgo/dns-provider-manager/compare/v1.2.0...v1.2.1) (2026-12-24)

### DPM no longer deletes records because a zone is missing

A record used to be deleted at Cloudflare as soon as its provider had no zone for it any more:
because the token lost its permission to list zones, or because the zone was ticked at another
provider. Now it stays there, and the list of records says why it is waiting. DPM removes a record
only when it is deleted or renamed, when the provider leaves its sites, or when another provider of
the same site takes over. A token that suddenly lists no zones at all is reported as a provider
that cannot be read. Every removal at a provider is now shown in the activity.

### An emptied primary no longer empties the whole AdGuard Home cluster

If the primary of a cluster came up without its data, the next run removed the rewrites, clients,
filter lists and custom rules from every other node within minutes. Such an area is now held back
when the list is empty, or when at least five entries and at least half of it are gone. The
other nodes keep answering, and the dashboard shows a warning. Make another node the primary to get
everything back, or press **Apply anyway** on the cluster's page if it was meant. The DNS and
general settings are not covered and are copied as before.

**After the upgrade**, clearing a large part of a list at the primary on purpose needs that extra
click.

### A config.yaml with a syntax error stops the start

The server now refuses to start when `config.yaml` has a syntax error, and the log names the line. Until now
the part that could still be read was used and the rest fell away without a word -- a tab in
the wrong place was enough to switch off a restriction such as `trusted_proxies`.

**Before the upgrade**, look for keys that are there twice, tabs used as indentation and quotes
that are never closed: such a file kept working so far and does not any more.

### Dependency updates

- `semver` 7.5.4 → 7.8.6

### Bug Fixes

* **deps:** Raise the semver behind umzug to 7.8.6 (GHSA-rfgr-cjwv-66j6) ([432c043](https://github.com/stefgo/dns-provider-manager/commit/432c0432fb4100838dceb8461937d5998302131e))
* Keep records without a zone and hold back an emptied cluster primary ([027f6df](https://github.com/stefgo/dns-provider-manager/commit/027f6df7983af91ff424363e7f5311fa0e8d6963))
* Refuse to start on a config.yaml with a syntax error ([390c8c2](https://github.com/stefgo/dns-provider-manager/commit/390c8c2e5a9f95cc97b2f1c55e891ce0e2af535e))

## [1.2.0](https://github.com/stefgo/dns-provider-manager/compare/v1.1.0...v1.2.0) (2026-12-15)

### Dialogs answer to Return

- **Confirmations can be answered from the keyboard.** Return confirms a question where
  nothing is lost, such as writing a record again or taking over a value. Where records
  are deleted, released, parked or taken off a provider, focus starts on Cancel, so Return
  cancels and going ahead takes Tab first. Before, every dialog put the focus on its ×
  button, and Return closed it.
- **"Adopt" and "Change sites" take Return.** Return adopts the entries into the chosen
  site, and in "Change sites" it saves the choice. The question that follows behaves like
  any confirmation: Return goes ahead where nothing is lost, and goes back where records
  would be parked or taken off a provider.

### Fixed

- **Escape in the second step of "Change sites" goes back** to the choice instead of
  closing the dialog and losing it. That step has no × anymore; Back and the confirmation
  are its two ways out.
- **A site in a selection list is ticked with Space only.** Return ticked it too, which
  left the dialog around the list no way to save from the keyboard.

### Dependency updates

- `@stefgo/react-ui-components` 4.12.1 → 4.13.0

### Features

* Answer to Return in the adopt and change-sites dialogs ([14bda7f](https://github.com/stefgo/dns-provider-manager/commit/14bda7f9a5325eb671b8d9914e7d123e4df6d381))

### Bug Fixes

* **deps:** update dependency @stefgo/react-ui-components to v4.13.0 ([5a9dd43](https://github.com/stefgo/dns-provider-manager/commit/5a9dd433df1a84252c26721c1297d84e496357b0))
* Go back from the confirmation step of "Change sites" on Escape ([8bb7de2](https://github.com/stefgo/dns-provider-manager/commit/8bb7de22c0a1200b581b488e09375f439264cf8c))
* Tick a row of a selection list with Space only ([d268813](https://github.com/stefgo/dns-provider-manager/commit/d268813e00e249c85b53303bc4b0b314ad612932))

## [1.1.0](https://github.com/stefgo/dns-provider-manager/compare/v1.0.0...v1.1.0) (2026-12-13)

### Read the status from elsewhere

`GET /api/v1/status` answers with what the dashboard shows -- the verdict (`healthy`,
`degraded`, `critical`, `unknown`) and every line of **Needs attention** with the dashboard's
text -- for Home Assistant, a monitoring system or a script. Besides a session it
takes a status token that opens this route and nothing else: set `statusToken` in
`config.yaml` or `DPM_STATUS_TOKEN` (`_FILE`), at least 32 characters. Without one
nothing changes. See [Status](https://stefgo.github.io/dns-provider-manager/api/#status).

### AdGuard Home clusters

A new provider type, **AdGuard Home cluster**, makes several AdGuard Home instances one
provider. One node is the **primary**; the other nodes become exact copies of it. The DNS
rewrites are always copied — every rewrite, not only those DPM manages — and, chosen per
cluster, general settings, DNS settings, client settings, DNS blocklists, DNS allowlists,
blocked services and custom filtering rules. Add the nodes in the provider editor the way a
site lists its providers, and mark the primary with the crown.

A record goes to the primary and right away to the other nodes. A change at the primary
reaches them with the next run, every 5 minutes by default (**Settings → Providers → Cluster
Sync Interval**), or at once with **Sync Now** on the cluster's page; **Check** next to it shows what differs at
each node without writing anything. A change made at another
node is written over and reported as a warning, so make changes at the primary's own address,
not through a virtual IP. Before saving, the editor shows what each node is about to get;
saving itself writes nothing to the nodes. While the primary cannot be reached nothing is
written. Blocked services need AdGuard Home v0.107.37 or later on every node. The new activity
kinds start with `cluster.` and can be sent to a webhook like any other. See
[AdGuard Home Clusters](https://stefgo.github.io/dns-provider-manager/clusters/).

Existing providers stay as they are; the database is updated by itself at the first start.

### Dependency updates

- Locked dependencies refreshed to the newest versions their ranges allow
- `dotenv` 17.4.2 → 18.0.10
- `node` image 22 → 26
- `@stefgo/react-ui-components` 4.12.0 → 4.12.1
- `@fastify/static` 10.1.12 → 11.0.0

### Features

* **cluster:** Check what differs at each node without writing ([20eec70](https://github.com/stefgo/dns-provider-manager/commit/20eec7036512b5f22d6f93ac2f53b364a8ce8f23))
* **cluster:** Keep several AdGuard Home instances alike as one provider ([307baf8](https://github.com/stefgo/dns-provider-manager/commit/307baf8b08650dfe94d8e1ece54900c82ce7cde8))
* **cluster:** Keep the clusters alike every 5 minutes by default ([b936f08](https://github.com/stefgo/dns-provider-manager/commit/b936f08fbc80e7fa33974bce1dc182d69b76686d))
* **providers:** Read a provider from a button next to Edit ([4eb602c](https://github.com/stefgo/dns-provider-manager/commit/4eb602cbe1d6e4a3d7d89a7cb03a8c5b56ac16d1))
* **providers:** Say in a toast how reading a provider went ([f52d9f2](https://github.com/stefgo/dns-provider-manager/commit/f52d9f2612eaa6b8ac6d38e3598014fc4b39032d))
* **providers:** Show the page actions of a provider as icons ([7b4e4f0](https://github.com/stefgo/dns-provider-manager/commit/7b4e4f0eeb60f7af84ceba3e31135692fde78961))
* **server:** Report the dashboard's status and findings at /api/v1/status ([71ef50a](https://github.com/stefgo/dns-provider-manager/commit/71ef50a721662af3861f66350d20c0809ff56bff))
* **settings:** Say in the toast what saving the settings changed ([d8a12aa](https://github.com/stefgo/dns-provider-manager/commit/d8a12aa2eba5e662fcef68610183e3d78b224cae))

### Bug Fixes

* **deps:** lock file maintenance ([#9](https://github.com/stefgo/dns-provider-manager/issues/9)) ([953f190](https://github.com/stefgo/dns-provider-manager/commit/953f190524e3216b2df578a373eb98a0158514f5))
* **deps:** update dependency @fastify/static to v11 ([#12](https://github.com/stefgo/dns-provider-manager/issues/12)) ([2b4fb98](https://github.com/stefgo/dns-provider-manager/commit/2b4fb98449988edb418a47a10640a51b5661c8ed))
* **deps:** update dependency @stefgo/react-ui-components to v4.12.1 ([#10](https://github.com/stefgo/dns-provider-manager/issues/10)) ([73cddab](https://github.com/stefgo/dns-provider-manager/commit/73cddabef0e6eefd70b83b08213bcb29cb2df6e2))
* **deps:** update node.js to v26 ([#7](https://github.com/stefgo/dns-provider-manager/issues/7)) ([fcb7694](https://github.com/stefgo/dns-provider-manager/commit/fcb769409a80e6bb215529529bff7677e9032c86))

### Dependencies

* **deps:** Bump minimatch from 11.0.9 to 11.0.13 ([#14](https://github.com/stefgo/dns-provider-manager/issues/14)) ([74266a9](https://github.com/stefgo/dns-provider-manager/commit/74266a971dc0b244f43a5aba96b053d8620e1ceb))

## 1.0.0 (2026-10-26)

### The first version

DNS Provider Manager keeps A, AAAA and CNAME records in one place, for the DNS servers that
should answer for them. This first version brings the server and its interface: sign-in with
local accounts or OpenID Connect, user management, the activity history, webhooks and the
settings.

### Records, sites and providers

Records are kept with the sites they belong to — a site is a group of DNS servers that give
the same answers, such as *internal* and *external*. The same name may have another answer in
another site. A record that would clash is refused before it is stored: the same record twice,
or a CNAME next to another record of its name on the same DNS server — whether that one is
DNS Provider Manager's or only the server's.

Providers — a Cloudflare API token, an AdGuard Home instance, a Samba AD domain — are set up
with their credentials, which are stored encrypted and never shown again. A dot in front of
each provider's name says whether its last reading worked. A click on a provider's row opens
its page: where it is reached, how its last reading went, the zones it uses and how many
records go to it. Every change to a record, site or provider is in the activity history, with
who made it.

### Records are written to Cloudflare and AdGuard Home

Saving a record writes it to every provider of its sites — Cloudflare and AdGuard Home — and
the list of records shows with one badge where it stands — the most urgent state at any of
its providers, each of them named in the badge's tooltip. The list can be narrowed to one
site or the parked records, and to the records that are in sync, have a problem somewhere, or
are still being written or removed. Several records can be picked in the list and given or
taken sites together; the dialog shows which sites all, some or none of them have, and asks
before saving, saying which providers get or lose records and which records would be parked. Before saving, the
editor shows what will happen at which provider, and it asks before a record is removed from
one. A record that moves to another site, say from Cloudflare to the AdGuard Home instances, is
removed from the old provider only once the new ones hold it. A provider that cannot be reached
keeps its share until it can: the write is tried again after its next reading, and a record
deleted meanwhile is listed until it is gone there too. Adding a provider to a site writes the
site's records to it; taking one out removes them — the site's editor says how many first.

TTL and Cloudflare's proxy are set per provider, in the record's editor: a table of the
providers it goes to shows where the record stands at each, what saving would do there, and
its TTL and proxy. A record can be proxied at one Cloudflare account and not at another, with
a TTL of its own at each. AdGuard Home has no TTL per record, so its row leaves both empty.
Adopting an entry and taking over a changed TTL or proxy set it for that provider alone.

A record can be parked: without a site it stays in DNS Provider Manager, marked *Parked* in the
list, and is removed from every provider until it gets a site again. Deleting a site parks the
records that belonged to it alone, and so does taking over a deletion that leaves a record
without a site.

DNS Provider Manager changes and deletes only what it wrote or adopted. A provider can be set to
*read only*: it is read and compared, never written — a safe way to look at what would happen
first.

### Drift

When a record is changed or deleted at a provider behind DNS Provider Manager's back, the next
reading reports it, in the list of records and in the activity history. *Write again* puts the
record back; *Take over* makes the provider's value the record's. A provider can be set to
correct drift by itself.

### A dashboard that says what needs a look

The start page sums up how DNS is doing — *Healthy*, *Degraded* or *Critical* — and lists
what needs a look: a provider that cannot be reached, a record that could not be written or
removed, a record changed or deleted at a provider, a site without a provider. Each line leads
to where it can be dealt with, and goes by itself once the problem is solved. Below, a tile
per site shows its providers, whether each answered at its last reading, and how many of its
records have a problem. The Providers entry in the sidebar carries a red dot while one of them
cannot be reached.

### Bring your existing records along

Every provider is read every few minutes (adjustable under *Settings → Providers*): the zones
of a Cloudflare token and the A, AAAA and CNAME records in them, the DNS rewrites of an AdGuard
Home instance, and the zones of a Samba AD domain — without the records its domain controllers
register for themselves. *Read Now*, on the list of providers and under *Unmanaged*, reads
them all at once instead of waiting. What the providers hold and DNS Provider Manager does not manage yet is
listed under *Unmanaged* and can be adopted into a site — one at a time, or several picked
together. The entries stay as they are; the site's other providers get the records written.
*Release* is the way back: DNS Provider Manager lets go of a record and leaves every provider
as it is, so what they hold is unmanaged again.

Several API tokens may see the same zone; each zone is used by one provider only. A provider
can use every zone its token sees, or only the ones ticked in its editor, and *Test
Connection* tries a token before it is saved. When a provider stops answering, and when it
answers again, the activity history says so.

What each kind of provider needs is described in the documentation's new *Providers* page —
mind that AdGuard Home locks an address out for a while after a few wrong passwords. AdGuard
Home has to be v0.107.33 or later; a Cloudflare token needs *DNS · Edit* to be written to.
Samba AD is read and compared; writing to it comes with a later version.

### Features

* Adopt an unmanaged entry from its row ([404535f](https://github.com/stefgo/dns-provider-manager/commit/404535fcf77a8d12c65bdd2cbff52c4433c3dee5))
* Change the sites of several records at once ([71bbb22](https://github.com/stefgo/dns-provider-manager/commit/71bbb22b77facdc5b260d06e6f3f3c453b3f1294))
* Confirm a change of the sites of several records ([8b30d30](https://github.com/stefgo/dns-provider-manager/commit/8b30d300d981fd5e05d69732922c95470db52a8e))
* Drop the target column from the provider list ([202f9cc](https://github.com/stefgo/dns-provider-manager/commit/202f9cce504c480ed19b46ef626a23db6177da7e))
* Drop the zone count from the Last Reading column ([f181251](https://github.com/stefgo/dns-provider-manager/commit/f18125172e7674023f3eb423d4f0b9f98009ad75))
* Filter the list of records by site and provider status ([4e29938](https://github.com/stefgo/dns-provider-manager/commit/4e2993860c31e3cb84f4e56bd1549b5feddefdc4))
* Give dpm a compass needle as its logo, on red ([744c356](https://github.com/stefgo/dns-provider-manager/commit/744c35654f54f5f44e0be3b7763ae75930fca823)), closes [#c0303f](https://github.com/stefgo/dns-provider-manager/issues/c0303f) [#9a2532](https://github.com/stefgo/dns-provider-manager/issues/9a2532)
* Head the save preview "Changes to providers" ([6f5bdec](https://github.com/stefgo/dns-provider-manager/commit/6f5bdecc1fc54d316f28aa3768c67d25ec436ac5))
* Keep the list of sites open in the record editor ([7bf081c](https://github.com/stefgo/dns-provider-manager/commit/7bf081cb815aa7c6babdec3a54012c23774e4aec))
* Leave the TTL column out of the list of records ([796235d](https://github.com/stefgo/dns-provider-manager/commit/796235d6423a45b5e5a2fdef795ef00383d6c689))
* Leave TTL and Cloudflare's proxy out of the record editor ([35c1588](https://github.com/stefgo/dns-provider-manager/commit/35c158825bf29a9138ca3cd9e22b3cad39ebf486))
* List Providers above Unmanaged in the sidebar ([b53a319](https://github.com/stefgo/dns-provider-manager/commit/b53a319a9dd3c237267e6886bd0b6182100c3759))
* List Sites below Providers in the sidebar ([d546744](https://github.com/stefgo/dns-provider-manager/commit/d546744bed59768eb68fb2fb1fd759d6be2aa0a7))
* List Unmanaged before Records in the sidebar ([2a124a1](https://github.com/stefgo/dns-provider-manager/commit/2a124a191480e34cd38c63ac11a50cfd9e86f203))
* Manage records, sites and providers ([b39a5fd](https://github.com/stefgo/dns-provider-manager/commit/b39a5fd1e55526c82508e5dda605a0c61f707ae1))
* Open a provider's page from its row ([522a493](https://github.com/stefgo/dns-provider-manager/commit/522a493a54cc60089b4f10026af3debad4277736))
* Park a record that has no site ([e064c83](https://github.com/stefgo/dns-provider-manager/commit/e064c838096c339354756e340b3eb3f399febc4a))
* Pick a record's sites the way a site picks its providers ([ebcfb49](https://github.com/stefgo/dns-provider-manager/commit/ebcfb49e4ab28d35f94590bee4bb6e1a31705dfc))
* Pick a site's providers the way pbcm picks a job's repository ([5df1b0a](https://github.com/stefgo/dns-provider-manager/commit/5df1b0a90f7a6e2e9ca30d42a2e9a9bb378038ef))
* Pick the sites of several records from the editor's list ([e1089a3](https://github.com/stefgo/dns-provider-manager/commit/e1089a3b2716dfacdc5d3479c2742a95e1df704c))
* Read AdGuard Home and Samba AD ([76030ef](https://github.com/stefgo/dns-provider-manager/commit/76030ef62427ae887482e3fd0d2380cdaea10db9))
* Read Cloudflare and adopt what it holds ([7f85be8](https://github.com/stefgo/dns-provider-manager/commit/7f85be8571d544ee07d3939203141184a5f26c85))
* Read every provider from the list of providers ([7fdd508](https://github.com/stefgo/dns-provider-manager/commit/7fdd50824a5dbd9469fb80388d1ae199d88841cf))
* Release a record back to unmanaged ([71d1621](https://github.com/stefgo/dns-provider-manager/commit/71d1621edb7c562662947fe0271a2f90934d01b2))
* Set Records apart in the sidebar ([a5ee819](https://github.com/stefgo/dns-provider-manager/commit/a5ee819df9e5cfafcefe5ae9f39f5d39cc23e978))
* Set the administration apart from the activity in the sidebar ([4f0fc5c](https://github.com/stefgo/dns-provider-manager/commit/4f0fc5cb0ef9e37a2245f1edc6a0dcc95af13a13))
* Set TTL and Cloudflare's proxy per provider ([45b72d0](https://github.com/stefgo/dns-provider-manager/commit/45b72d0c8ce3cf88ba61c531c477c5579e683e4d))
* Set up the server with sign-in, activity, webhooks and settings ([f1f5c3f](https://github.com/stefgo/dns-provider-manager/commit/f1f5c3ff015db481e2b0656fa29ac7b1b944cce6))
* Show a record's providers as a table in its editor ([ef18a0f](https://github.com/stefgo/dns-provider-manager/commit/ef18a0ffe517e6adf90bf26a9e6342f43086fe62))
* Show a record's state at its providers as one badge ([bf9c321](https://github.com/stefgo/dns-provider-manager/commit/bf9c321a08d3f2c0e58606bde133cec3edead500))
* Show how DNS is doing on the dashboard ([ceee7e4](https://github.com/stefgo/dns-provider-manager/commit/ceee7e4f25484ff32aa9bb2b6858a9e842bc2776))
* Show names and values of records in the regular font ([3a370df](https://github.com/stefgo/dns-provider-manager/commit/3a370dffeb3b73cad4b59fa2e66fa464b658c917))
* Show the zone of an unmanaged entry beside its provider ([8519c5c](https://github.com/stefgo/dns-provider-manager/commit/8519c5c3fdc9af315ab4b440418a2d2bd9f5fb2e))
* Show whether a provider can be read with a dot in its row ([d4f2276](https://github.com/stefgo/dns-provider-manager/commit/d4f22768df3720aae94ecbc2b74c9bb3c01bbac6))
* Write records to Cloudflare and AdGuard Home, and report drift ([5c08d7d](https://github.com/stefgo/dns-provider-manager/commit/5c08d7d19f4778f40ceb1f3d1e56fcf478c0bd7d))

### Bug Fixes

* Align the site and provider pickers with the other fields ([e4e130f](https://github.com/stefgo/dns-provider-manager/commit/e4e130fcd96c6df272ece1e9507703da75430653))
* Ask for no save preview while a new record is incomplete ([bc5a609](https://github.com/stefgo/dns-provider-manager/commit/bc5a609a54a6bbb26fa0d30dd262e01a11edb963))
* Show a provider's details in the regular font ([ad3d30d](https://github.com/stefgo/dns-provider-manager/commit/ad3d30daa4cbabefab67d238215741210c3494be))
