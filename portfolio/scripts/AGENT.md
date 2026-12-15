# Weekly projects agent

A scheduled Claude Code task looks at this repository once a week and puts any
new project on the site. It runs in the cloud, on its own, and publishes
straight to production — there is no review step.

## What it does

1. Clones `cha1mhn/Experiments`.
2. Runs `node portfolio/scripts/sync-projects.mjs check`, which lists top-level
   directories with no card in the `PROJECTS` array of `portfolio/index.html`.
3. For each one, reads the directory to work out what it is, then runs
   `sync-projects.mjs add` with a display name and a one-line description.
4. Commits to `main` and pushes. Vercel deploys `main` to chaimohan.xyz.
5. Stops without committing if `check` reports nothing new, which is the usual
   week.

## What counts as a project

Any top-level directory that is not hidden and is not in the script's `SKIP`
set — `portfolio`, `node_modules`, `scripts`, `docs`, `assets`. A directory does
not need a README, though the agent uses one when it is there.

To keep a directory off the site for good, add its name to `SKIP` in
`sync-projects.mjs`.

## The script

Deterministic, no network, no dependencies. It owns detection and the file
edit; the agent only supplies the wording.

```
node portfolio/scripts/sync-projects.mjs check
node portfolio/scripts/sync-projects.mjs add --dir NAME --name "Display Name" \
  --desc "One line." [--lang JavaScript]
```

`check` prints `{ carded: [...], new: [...] }`. Each new entry carries the
directory's dominant language, guessed from file extensions, and the first
prose line of its README.

`add` appends an entry to `PROJECTS` in the array's existing format, and adds
the language to `LANG_COLOR` with its GitHub Linguist colour if it is missing —
without that the language dot renders colourless.

## House rules for the description

- One sentence, about 20 words, no full stop missing and no marketing.
- Say what the thing does, not that it is "a tool for" doing it.
- Match the existing cards in tone. Read them before writing a new one.
- Only claim what the code and README support. An empty scaffold is described
  as a scaffold.

## Changing or stopping it

The schedule lives in Claude Code, not in this repository. Ask Claude to list
scheduled tasks, then disable or re-time "Weekly portfolio projects sync".
