# Upgrade Notes

What a release changes for a running installation and what you have to do about it, newest
first. A release without an entry here needs nothing beyond
`docker compose pull && docker compose up -d`.

## A cluster may hold an area back

When the primary of an AdGuard Home cluster loses all of a list, or at least five entries and
half of it, between two runs, the list is not copied to the other nodes any more until somebody
presses **Apply anyway** on the cluster's page. If a script or a person clears large parts of the
primary on purpose, that step is new. See
[When the primary loses its entries](clusters.md#when-the-primary-loses-its-entries).

The update adds a column to the database by itself.

## A config.yaml with a syntax error stops the start

A `config.yaml` with a syntax error -- a key that is there twice, a tab used as indentation, a
quote that is never closed -- used to be read as far as possible, and the rest was lost
without a word. The server now ends the start and log the line:

```
Invalid config.yaml -- line 12, column 1: this key is there twice
```

- **Check the file before upgrading**; one that worked in spite of such an error does not any
  more. Correct the line and start again. Nothing in the file is changed.
