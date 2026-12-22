# ADR 014: GitHub Actions tests every push and deploys main over SSH after approval

Status: Accepted. Decision date: 2026-12-19. Decision owner: lumabanls, by the user's choices on the day. They asked to "create github action for ci/cd". Asked how GitHub should reach the server, they chose "GitHub logs in by SSH"; asked when to deploy, "After I approve". The details below are the agent's. This adds to [ADR 012](012-oci-compute-docker-host.md) and [ADR 013](013-shared-proxy-xjordev-subdomains.md), whose decisions stand.

## Context

GitHub Actions was chosen for CI on 2026-11-11 ([SDD](../SDD.md)), with the baseline in [DEVELOPMENT](../DEVELOPMENT.md#ci-baseline), but nothing was built. Releases are typed by hand on the VM ([RELEASE](../RELEASE.md#each-release-on-the-vm)).

Three facts shape the design:
- The repository is public, so anyone can open a pull request, and any GitHub user can read a run's output.
- Since 2026-12-07 the VM accepts SSH only from the owner's home address. GitHub's machines have a different address on each run.
- The site holds private data, and the test database has no backups (PRD D11).

## Decision

1. One workflow, [ci-cd.yml](../../.github/workflows/ci-cd.yml). Every push to `main` or `develop` and every pull request gets the Release build, both test projects against a throwaway PostgreSQL 17, and the documentation checks. These jobs hold no secrets.
2. A push to `main` that passes can be deployed. The job waits in the GitHub environment `test-site` until the owner approves it. Its secrets exist only in that environment, which only `main` can use.
3. The job opens TCP 22 to its own address, deploys, and closes it again ([ssh-access.sh](../../deploy/oci/ssh-access.sh)). The rule goes in a network security group that holds nothing else, so the owner's own SSH rule is never touched.
4. GitHub's SSH key can run one script, [deploy.sh](../../deploy/oci/deploy.sh), and nothing else. The script accepts only a commit that is on `main`, applies the database changes, then builds and starts the site. It stops at the first failure. Its details stay in a log on the VM; GitHub shows only the step names.
5. The image is still built on the VM (ADR 012). The steps by hand stay, for rolling back and for when GitHub or Oracle's API is down.

## Alternatives and rationale

| Option | Benefits | Costs / reason chosen or rejected |
|---|---|---|
| GitHub logs in by SSH, port opened for each run (chosen) | Starts at once; the result shows in GitHub | GitHub stores an Oracle key and an SSH key. Both are limited (below) |
| The VM checks GitHub for approved releases | No open port and no key at GitHub | Deploys start some minutes later. Offered; not chosen |
| A GitHub runner on the VM | No open port | GitHub advises against its own runners on public repositories: a pull request could run code on the server |
| SSH open to everyone | Simplest | Undoes the rule of 2026-12-07, made after 4,055 failed logins in two days |
| Deploy on every merge, without approval | One step fewer | Database changes would run unattended, with no backup to return to |
| Checks only, deploy by hand | No keys at GitHub | The owner asked for deployment too |

## Consequences and verification

- **If GitHub's secrets leak,** the Oracle key can change only the rules of the one group, and the SSH key can only redeploy commits already on `main`. The Oracle key could still open a port on the VM to everyone, but only services already listening would be reachable: SSH, which takes keys only, and Caddy.
- **Approving is the release.** It also runs that release's database changes, so read them first. There is still no backup (D11).
- **Going back:** the workflow refuses an older commit when `main` has moved on. Roll back by hand on the VM, or revert on `main` and approve that.
- A run that dies before its last step can leave port 22 open to one GitHub address. The next run removes the rule before it starts.
- Actions and the OCI CLI are pinned to a version (`@v7`, `3.97.1`) and need updating by hand.
- CI tests the code on an Intel machine, not the Arm image. A broken Dockerfile shows up only when the VM builds, before the running site is replaced.
- **State on 2026-12-19:** written and pushed to `develop`, where the first test run on GitHub passed ([evidence](../delivery/evidence/2026-12-19-f16-ci-cd.md)). The Oracle and GitHub parts of the one-time set-up in [RELEASE](../RELEASE.md#deploying-from-github-one-time-set-up) were done the same day; the server part on 2026-12-22, when the first approved deployment released `84ecd80`. F16 DP09–DP14 hold what to observe.
- Revisit when the site needs more than one server, or when images are built somewhere other than the VM.
