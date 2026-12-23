<!--
The hand-written part of the next release: what is new, why it matters, and
what an upgrade needs. It is placed above the list of commits in the GitHub
release and in CHANGELOG.md.

Write below this comment. Use "###" for headings -- "##" is the level of the
version itself. A release with nothing written here is refused. A beta from
dev keeps the text; the stable release from main empties this file again.

Nothing inside an HTML comment is published.
-->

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
