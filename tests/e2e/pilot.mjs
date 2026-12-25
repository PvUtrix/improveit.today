// Local pilot only. Run against a test DB. This creates two synthetic users.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

const base = 'http://127.0.0.1:18870';
const run = randomUUID().slice(0, 8);

async function request(method, path, expected, token, body) {
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(body && { 'Content-Type': 'application/json' }),
    },
    body: body && JSON.stringify(body),
  });
  assert.equal(response.status, expected, method + ' ' + path + ' returned ' + response.status);
  console.log(method, path, response.status);
  if (response.headers.get('content-type')?.includes('application/json')) {
    return response.json();
  }
  return response.text();
}

async function register(prefix) {
  const username = prefix + '_' + run;
  const { data } = await request('POST', '/api/auth/register', 201, null, {
    username,
    email: username + '@pilot.invalid',
    password: randomUUID(),
  });
  return data;
}

assert.match(await request('GET', '/map', 200), /<title>ImproveIt.Today/);
assert.equal((await request('GET', '/api/health', 200)).status, 'ok');
await request('GET', '/metrics', 404);
await request('GET', '/api/metrics', 404);
await request('GET', '/api/problems', 401);
const owner = await register('owner');
const voter = await register('voter');
const profile = await request('GET', '/api/users/' + owner.user.id, 200, voter.token);
assert.equal('email' in profile.data, false);
const report = {
  title: 'Pilot ' + run,
  category: 'roads',
  description: 'Local test',
  latitude: 0,
  longitude: 0,
};
await request('POST', '/api/problems', 400, owner.token, { ...report, latitude: 91 });
await request('POST', '/api/problems', 400, owner.token, { ...report, mediaUrls: ['test'] });
const { data: problem } = await request('POST', '/api/problems', 201, owner.token, report);
const path = '/api/problems/' + problem.id;
try {
  const listed = await request('GET', '/api/problems', 200, voter.token);
  assert.ok(listed.data.some((p) => p.id === problem.id && p.longitude === 0));
  await request('PATCH', path, 403, voter.token, { status: 'resolved' });
  await request('DELETE', path, 403, voter.token);
  const vote = { problemId: problem.id, voteType: 'upvote' };
  await request('POST', '/api/votes', 201, voter.token, vote);
  const stats = '/api/votes/problem/' + problem.id;
  assert.equal((await request('GET', stats, 200, owner.token)).data.upvotes, 1);
  await request('DELETE', '/api/votes', 200, voter.token, vote);
  assert.equal((await request('GET', stats, 200, owner.token)).data.upvotes, 0);
  for (const status of ['resolved', 'reopened']) {
    await request('PATCH', path, 200, owner.token, { status });
    assert.equal((await request('GET', path, 200, voter.token)).data.status, status);
  }
  await request('GET', '/api/payments', 404, owner.token);
  await request('GET', '/api/crowdfunding/campaigns', 404, owner.token);
} finally {
  await request('DELETE', path, 200, owner.token);
  for (const { refreshToken } of [owner, voter]) {
    await request('POST', '/api/auth/logout', 200, null, { refreshToken });
  }
}
console.log('Pilot checks passed for run', run);
