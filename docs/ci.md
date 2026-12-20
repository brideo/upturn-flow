# Independent validation

The [reusable consumer job](../.github/workflows/page-quality.yml) runs the caller checkout on an ephemeral GitHub-hosted Ubuntu runner. See [GitHub reusable workflow access](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows), checked 2026-12-20. Enable access from the private framework repository only for approved caller repositories. Pin the workflow to the reviewed full commit SHA. This sharing does not give npm or the caller token arbitrary access to private dependencies.

## Consumer setup

1. Build and pack the same reviewed revision. Verify its SHA-512 against your trusted build. In a private consumer, install the tarball as a pinned dev dependency from a versioned local vendor path. Include the tarball and npm lockfile in the consumer checkout. Keep the project bundle lock in sync. For browser checks also pin Playwright and Lighthouse in the consumer lockfile and verify Chrome availability.
2. Provide a reviewed npm script named `flow:setup` for dependencies and building if needed. Initial npm installation disables lifecycle scripts. For page checks provide `flow:preview` to serve that checkout in the foreground at the specified loopback origin. For example, a Next.js project can use `next build` followed by `next start -H 127.0.0.1 -p 3000`. Avoid rebuilding into a running server's output directory. Move the build gate into setup when serving its artifacts. The job checks readiness with a GET to the root. Use only synthetic, read-only previews.
3. Configure reviewed checks in the caller. The `code` and `security` suites run all project gates. For security include explicit locked local scanners and their reviewed configuration. The `page`, `seo`, `accessibility` and `performance` suites run all project and page gates together to prevent partial green results. Choose one suite per job. Optional `profile` accepts comma-separated IDs. No AI credentials or reviewer decisions are supplied.
4. Use only trusted, reviewed revisions. The flag below authorises local project code, including npm scripts, for each invocation. Restrict manual dispatch permissions and eligible refs. Avoid secrets, self-hosted runners, unreviewed PRs and privileged triggers. Fork PRs and pull_request_target fail closed. Protect required checks and configuration with independent review.

```yaml
name: Local page gates
on: workflow_dispatch
permissions:
  contents: read
jobs:
  quality:
    uses: YOUR_ORG/upturn-flow/.github/workflows/page-quality.yml@FULL_REVIEWED_COMMIT_SHA
    with:
      reviewed: true
      suite: page
      config: upturn-flow.yml
      path: /
      url: http://127.0.0.1:3000
      archive: true
```

The summary and optional seven-day archive contain the checked revision and validation outcome only. Raw reports, logs and screenshots may contain private content. They stay on the runner. Review project command output for sensitive logging before enabling CI. Use local validation to inspect full evidence.

## Adapting the examples

Copy one configuration from examples into an existing consumer after initialisation. Replace paths and commands with installed tools. Verify the loopback port and route, expected metadata, token and interaction assertions. Use isolated testing data and run `upturn-flow validate --allow-commands --path /` locally after review.

- **Laravel with Inertia and React** requires locked Composer and npm dependencies, Pint, PHPStan with the project's Larastan configuration, test environment and database, plus lint, typecheck and build scripts. Start the app at port 8000. Verify Inertia SSR separately.
- **Magento** assumes a configured disposable storefront on port 8080, Magento coding standard, PHPStan and PHPUnit. Select a product detail path in place of the root. Confirm store scope and canonical hostname. No setup or reindex commands are included.
- **Next.js** expects a TypeScript App Router project with ESLint and a noninteractive test:ci script. Use a separate build directory for validation when a preview is active, or enforce the build in setup as described above.

The [framework job](../.github/workflows/framework.yml) checks skills, schemas, adapters, package contents and dependencies without publishing. The matrix is a target. YAML parsing and local tests do not establish hosted runner, browser, PHP stack or Windows compatibility.
