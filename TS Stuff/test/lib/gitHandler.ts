import { $ } from 'bun';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { log, styleError, styleHighlight } from './logger';

export async function pushCommitMessage(repoUrl: string, branch: string, message: string
) {
    log(`Pushing empty commit to ${styleHighlight(repoUrl)} on branch ${styleHighlight(branch)}...`);
    const tempDir = await mkdtemp(join(tmpdir(), 'git-empty-'));

    try {
        await $`git clone --bare --depth=1 --filter=tree:0 --single-branch --branch ${branch} ${repoUrl} ${tempDir}`.quiet();

        const parentSha = (await $`git -C ${tempDir} rev-parse HEAD`.text()).trim();
        const treeSha = (await $`git -C ${tempDir} rev-parse HEAD^{tree}`.text()).trim();

        const newCommitSha = (
            await $`git -C ${tempDir} commit-tree ${treeSha} -p ${parentSha} -m ${message}`.text()
        ).trim();

        await $`git -C ${tempDir} push origin ${newCommitSha}:refs/heads/${branch}`.quiet();

        log(`Pushed empty commit: ${styleHighlight(newCommitSha)}`);
        return newCommitSha;
    } catch (error) {
        log(`Error pushing commit: ${styleError(error as string)}`);
        throw error;
    } finally {
        await rm(tempDir, { recursive: true, force: true });
    }
}