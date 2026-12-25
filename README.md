# familiar-theme

The theme format for [familiar](https://github.com/khughitt/familiar), which gives each
coding-agent session a pet. This package defines what a theme pack holds, and reads and
validates one. It ships no art.

**You do not need to install this to use familiar.** Familiar fetches it as a dependency.
[Install familiar](https://github.com/khughitt/familiar#install), then
[add a theme](https://github.com/khughitt/familiar#themes).

Read on if you are writing a theme by hand or building a tool that reads one. It is a
separate package so that theme makers and theme repositories can validate a pack without
the familiar engine. For a complete example, see
[familiar-cats](https://github.com/khughitt/familiar-cats), whose
[workflow](https://github.com/khughitt/familiar-cats/blob/main/.github/workflows/validate.yml)
validates the pack on every push. With familiar installed, `familiar theme validate <directory>`
makes the same check.

Run this package's tests with `npm test`.

## A minimal pack

A pack is a directory holding `theme.yaml` and six PNG images for each member, one per
state:

```text
my-theme/
  theme.yaml
  sprites/
    pip/
      idle.png            at rest
      working.png         busy with a task
      needs-input.png     waiting for your answer
      needs-approval.png  waiting for your permission
      error.png           something failed
      done.png            finished
```

```yaml
spec-version: 2
id: my-theme
label: My Theme
rows: 4
members:
  - id: pip
    label: Pip
    roles: [default]
    persona: a small, curious robot
    asset-root: sprites/pip
    animation:
      kind: static
    poses:
      idle: standing still, eyes half closed
      working: typing quickly
      needs-input: looking at you, one hand raised
      needs-approval: holding out a form
      error: sparks from one antenna
      done: arms up
```

Every field shown is required except `rows`, the height of the pet in terminal rows (12
when absent). `members` is a list; add an entry and an image directory for each further
character. Ids use lowercase words joined by hyphens, and each `asset-root` must end in
`sprites/<member id>`. `persona` and `poses` are text for people: a description of the
character and of each image. Exactly one member holds the `default` role; give the others
`roles: []`.

Check the pack with `familiar theme validate my-theme`. It stops at the first problem, so
run it again after each fix. Then install it with `familiar theme add ./my-theme`.

## Descriptor (spec-version 2)

`theme.yaml` starts with `spec-version: 2`; a pack at any other version is
refused. Package version 0.4.0 is the first to speak it.

- Each member must declare `roles:`, using `roles: []` if it has none. Role ids
  match `ID_RE` (`^[a-z0-9]+(-[a-z0-9]+)*$`). A member may list each role only
  once, and each role has at most one holder. Exactly one member holds
  `default` (`DEFAULT_ROLE`), the reserved role for agents with no role or a role
  the pack does not cover. No other role id has meaning in the contract.
  `memberForRole(pack, role)` returns the holder or `null`;
  `defaultMember(pack)` returns the `default` holder; `pack.byRole` maps role to
  member id.
- Slots are not part of the contract; nothing in a pack mentions one.
- `world:` is optional. When present it names an `asset-root` (which may not be,
  contain or lie inside any member's), one `size`, and `locales`: `home`
  (required) plus any of `captured`, `scoped`, `designed`, `planned`,
  `implementing`, `verified`, `closed` (`LOCALES`), each an `image` (a `.png`
  under the world's asset-root, of exactly `size`) and its `places`, the floor
  positions in image pixels, in fill order. Each locale needs at least one
  `[x, y]` pair of whole numbers with `0 <= x < width` and `0 <= y < height`.
- A pack holds at most `LIMITS.MAX_MEMBERS` (64) members. The pack-wide limits
  (entry count, total encoded bytes, total decoded bytes) are derived from it.

In the parsed pack, `world` is `null` when omitted. Otherwise it contains
`assetRoot` (the pack-relative path), `assetDir` (the absolute directory),
`assetDirProof` (`'lexical'`), `size` (`{ width, height }`) and `locales` (a
`Map` keyed by locale name). Each locale has `image` (relative to `assetRoot`),
`imagePath` (absolute), and `places` (an ordered array of `{ x, y }` objects).
The loaders resolve the real asset directory, update the image paths and mark
the proof as `'filesystem'`. On proof failure they record `assetRootFault`
in place of `assetDir` and `assetDirProof`.

The public surface is `src/index.js` alone. Alongside the parser and loaders,
role and world helpers include `memberForRole`, `defaultMember`, `LOCALES`,
`DEFAULT_ROLE`, `assertLocale`, `localeOrThrow` and `localeAssetFor`.
`assertLocale(name)` returns a known locale name or throws.
`localeOrThrow(pack, name)` returns the pack's locale entry or throws if the
name is unknown or the pack lacks the world or the locale.
The entry point also exposes `packEntryRole`, `LIMITS` and `validateThemePack`.

## Pack content

A pack is its descriptor and what the descriptor names, not the directory
that holds it. `packEntryRole(pack, relPath)` gives every path one role:

- `content`: `theme.yaml`; any path whose first segment starts,
  case-insensitively, with `licen`, `copying` or `notice` (licence files and
  licence directories, with everything beneath them); each member's
  `asset-root` and everything beneath it; and, when the descriptor declares a
  `world:`, the world's `asset-root` and everything beneath it (the locale
  images).
- `ancestor`: a proper prefix of some member's or the world's `asset-root`
  (`sprites`). It must be a real directory.
- `outside`: everything else. The gate never examines it, and installers
  never copy it.

The gate reads the descriptor once and validates content only, so a working
checkout with tool workspaces, symlinks or build output beside the pack
validates as it stands. Installers copy exactly the content.
