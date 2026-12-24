# Releasing (maintainers)

Releases are **immutable**: once a release is published it cannot gain or change assets, and
its tag name is reserved forever, even if the release is deleted. The release workflow is built
around that: it checks everything first, then creates a draft, attaches `ready_home.zip`,
publishes, and verifies.

## Tag names

- Stable: `vX.Y.Z` (for example `v0.3.0`)
- Beta: `vX.Y.Z-beta.N` (for example `v0.3.0-beta.4`); release candidate: `vX.Y.Z-rc.N`
- `N` starts at 1 with no leading zeros. Anything else is rejected.
- **Never reuse a tag.** If a release is wrong, ship the next number. History: `v0.2.0` was
  published before its zip was attached, so it is unusable and its name is burned (its git tag
  still points at `5d17b86`); `v0.2.1` is its replacement.

## Versions in the repository

`manifest.json`, `pyproject.toml` and `package.json` (and `package-lock.json`) carry the same
version. Before the first beta of a new line, bump them in a PR to the base `X.Y.Z` (for the
`v0.3.0-beta.N` line: `0.3.0`). Betas do not need their own bump: the build stamps the full tag
version (`0.3.0-beta.4`) into the zip's `manifest.json` only, and changes nothing else in that
file. A stable release ships exactly what is committed. The workflow refuses to release if the
three files disagree or do not match the tag's base version.

## What's new entry for every new release line

Every new **major or minor release line** (0.6, 0.7, 1.0, ...) needs a "What's new" entry in
English and Dutch in `custom_components/ready_home/whats_new.json`. The integration shows it
once to users when they first run that line. This applies from line 0.6; earlier lines are not
checked.

- **When:** the entry is **required for the final release** of the line (v0.6.0, not
  v0.6.0-beta.N or -rc.N). Preferably add it before the first beta of the line, so testers see
  it too, but betas and release candidates are exempt and can be cut without it. Patch
  releases of a line that already has its entry need nothing new.
- **How to write it:** the same plain, human style as the release notes (v0.4.0 is the
  reference): say what users can do now, in everyday words. No PR numbers, no internal
  jargon, no list of pull requests.
- **Shape:** an object in `entries` with `line` (`"0.6"`), `kind` (`"whats_new"`), `title` and
  `body`. `title` and `body` each need non-empty `en` and `nl`; `body` is a list of short
  plain-text lines.
- **Who checks:** the reviewer of the version bump PR confirms the text reads well in both
  languages. The machine check below only proves that it exists.
- **The check:** `scripts/release/check_whats_new.py` reads the manifest's `major.minor` and
  the tag's kind (stable or prerelease, from `validate_tag.py`). For a **final** release it
  fails when the line has no complete entry. For a **beta or rc** it prints "pre-release: What's
  new entry not enforced" and passes, but still fails if `whats_new.json` is unreadable or
  malformed, or if an entry for the line exists and is incomplete, because that file ships to
  users. The release workflow runs it right after the version check, also in a dry run. The
  normal test suite (`tests/test_whats_new_line.py`) runs it in pre-release mode against the
  repository, so bumping the manifest to 0.6.0 before the entry is written does not break
  main; the hard requirement for finals lives in the release workflow.
- **If it fails:** add the entry for the manifest's line to `whats_new.json` (both languages,
  every field non-empty) in a PR, merge it, then run the release again with the new SHA.

## Cut a release

Always ship a **commit SHA**, never a moving branch.

```bash
git fetch origin
SHA=$(git rev-parse origin/main)    # use origin/main, local main can be stale

# 1. Rehearse: builds and verifies the zip, uploads it as a workflow artifact,
#    creates no tag or release. dry_run is on by default.
gh workflow run release.yaml -f tag=v0.3.0-beta.4 -f ref=$SHA

# 2. Publish for real, with the same SHA.
gh workflow run release.yaml -f tag=v0.3.0-beta.4 -f ref=$SHA -f dry_run=false
```

The workflow fails before anything permanent happens if the tag is malformed or already used
(as a git tag or a release), if the ref does not resolve, if the commit has no successful `Test`
and `Validate` run, or if the zip's manifest is wrong. Betas and release candidates are
published as pre-releases; only stable tags are marked Latest.

**Do not create or publish a release by hand** before the zip is attached. That is how
`v0.2.0` was burned. If a run fails before publishing it removes its draft, so you can retry
the same tag. If it fails after publishing, the release is immutable: check it with
`gh release verify <tag>` and use the next tag if it is bad.

## Release notes

Every release needs **hand-written, human-readable notes**. The auto-generated list ("What's
Changed", PR titles, author mentions) is only a starting point and is not acceptable as the
final text. v0.4.0 is the reference: `gh release view v0.4.0`.

Do this in the same session as the release, right after the workflow publishes. The notes
body can still be edited after publishing (only the tag and assets are immutable):

1. Let the workflow publish. It generates a draft body from PR labels.
2. Write the notes (template below) to a file, in plain user-facing language.
3. `gh release edit <tag> --notes-file notes.md`
4. Check with `gh release view <tag>`. A release is not done until this is checked.

Template:

```markdown
One or two plain sentences on what this release is. Say that data and settings stay as they are.

## What's new

**One bold sentence per user-visible change.**
A line or two on what it means for the user. Short bullets if there are several parts.

## Good to know

- Anything that changes behaviour or resets something (omit if nothing).

## Also better behind the scenes

- Reliability and correctness fixes, in plain words (omit if nothing).

---

**Full changes:** [vPREVIOUS...vNEW](https://github.com/tempi-marathon/ha-ready-home/compare/vPREVIOUS...vNEW)
```

Rules: no PR numbers, no author handles, no internal work (Spec Kit, CI, docs tooling), and
keep the compare link. Patch releases can be a single short section.

Generated notes are grouped by PR label (`enhancement`, `bug`, `accessibility`,
`documentation`, everything else). PRs labelled `internal` or `dependencies`, and Dependabot
PRs, are left out. Label tooling-only PRs (Spec Kit scaffolding, CI chores) `internal`.

The generated draft starts from the previous tag, chosen automatically:

- a beta or rc starts from the previous beta/rc of the same `X.Y.Z` line, or from the last
  stable release for `beta.1`;
- a stable release starts from the previous stable release.

Override with `-f notes_from=<tag>`.

## Promote a beta to stable

Build the stable tag from the **same commit** the last good beta shipped, in one pass:

```bash
SHA=$(git rev-parse v0.3.0-beta.4^{commit})
gh workflow run release.yaml -f tag=v0.3.0 -f ref=$SHA                   # dry run
gh workflow run release.yaml -f tag=v0.3.0 -f ref=$SHA -f dry_run=false
```

Never publish `v0.3.0` by hand and attach the zip afterwards. Because the committed versions
already equal `0.3.0`, the stable zip's `manifest.json` is exactly the committed file.
