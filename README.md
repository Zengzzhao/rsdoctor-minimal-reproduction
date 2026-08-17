# Rsdoctor loader pitch/normal lookup reproduction

This repository reproduces a Loader Details lookup collision in Rsdoctor
1.6.2. It contains one Next.js page and an identity pre-loader. The extra
loader causes Next's `next-swc-loader` to record both its pitch hook and its
normal transform with the same loader name and `loaderIndex`.

## Environment

- Node.js 18 or newer
- Next.js 15.5.10
- `@rsdoctor/webpack-plugin` 1.6.2
- `@rsdoctor/cli` 1.6.2

## Reproduce

```bash
npm install
npm run build:report
npm run inspect:report
```

The inspection command prints two `next-swc-loader` records. A representative
result looks like this:

```text
phase    loaderIndex  inputLength  outputLength
pitch    2            0            0
normal   2            > 0          > 0
```

It then demonstrates that the old lookup, which matches only `loader` and
`loaderIndex`, returns the pitch record when the normal record is selected.

To reproduce the UI behavior, run:

```bash
npm run analyze
```

Open **Compile Analysis > Loaders Analysis**, select
`src/pages/index.tsx`, select the normal `next-swc-loader` execution, and open
**Loader Details**.

### Actual behavior

Loader Details displays:

```text
No loader result. If you use the Brief Mode, there will not have loader results.
```

### Expected behavior

The normal execution should display its non-empty input/output diff. Pitch and
normal executions must be distinguished with `isPitch` in addition to `file`,
`loader`, and `loaderIndex`.

## Data safety

Generated `.next` and `rsdoctor` report directories are ignored because report
files contain local absolute paths. Only the synthetic source and configuration
in this repository should be committed.
