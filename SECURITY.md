# Trust boundary

Run only on trusted disposable repositories, tool installations and synthetic previews. Review config, managed paths and lock, installed extensions, shell environment, dependency scripts, tests and local instructions. Do not place credentials in commands, URLs, task packs, screenshots or fixtures. Headless access sends task context to the selected vendor under that tool's settings. Never use this with sensitive customer data.

Git-visible file fingerprints detect changes after stages. They do not sandbox tools, stop malicious subprocesses, detect changes to ignored files or authenticate a local reviewer's identity. Project programs can read user files and access the network. Run in a low-privilege isolated environment with restricted network and separate approval authority. Protect the evidence directory from untrusted writers. Use a protected independent CI checkout for enforcement. A local pass alone does not establish trust.

The CLI rejects symlinks in inspected project paths, runs command arrays without shell interpolation and reduces inherited environment. The token scan covers selected patterns in small text files. Use dedicated dependency, secret and static checks as additional project commands. Do not change protection rules to get a pass.

Local evidence includes paths, content-derived metadata, screenshots and raw reviewer inputs. Output filtering is best effort. Inspect before sharing. No automatic upload or expiry. When retention ends and no process holds a lock, archive or delete only the selected run directory. Report suspected leaks privately to the repository owner and rotate affected credentials.
