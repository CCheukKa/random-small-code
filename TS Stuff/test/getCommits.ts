export { };

// const repoURL = `https://api.github.com/repos/CINTEC-6arts/upload-bin/commits?since=${new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()}&per_page=5`;
const repoURL = `https://api.github.com/repos/CINTEC-6arts/vex-attendance-system/commits?per_page=5`;

const res = await fetch(repoURL, { method: "GET" });
if (!res.ok) {
    throw new Error(`Failed to fetch ${repoURL}: ${res.status} ${res.statusText}`);
}

const message = ((await res.json()) as Array<any>)
    .sort((a, b) => b.commit.author.date.localeCompare(a.commit.author.date))
    .map(commit => commit.commit.message)
    .find(message => message.includes("chore:"));
console.log(message);
