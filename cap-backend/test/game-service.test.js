import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import cds from '@sap/cds';

const { GET, POST } = cds.test(import.meta.dirname + '/..');

describe('GameService OData V4 API', () => {
  const BASE = '/odata/v4/game';
  let sessionId;

  it('should load all 7 initial StoryNodes from CSV', async () => {
    const { status, data } = await GET(`${BASE}/StoryNodes`);
    assert.equal(status, 200);
    assert.equal(data.value.length, 7);
  });

  it('should progress to TRUE ENDING, record ChoiceLogs, and update EndingStats', async () => {
    // 1. 세션 생성
    const createRes = await POST(`${BASE}/GameSessions`, { player_name: 'Test_Runner' });
    assert.equal(createRes.status, 201);
    assert.equal(createRes.data.current_node_id, 'N01');
    sessionId = createRes.data.ID;

    // 2. N01 -> N02_A -> N03_A -> END_TRUE
    await POST(`${BASE}/GameSessions(${sessionId})/GameService.selectChoice`, { choice: 'A' });
    await POST(`${BASE}/GameSessions(${sessionId})/GameService.selectChoice`, { choice: 'A' });
    const endRes = await POST(`${BASE}/GameSessions(${sessionId})/GameService.selectChoice`, { choice: 'A' });

    assert.equal(endRes.status, 200);
    assert.equal(endRes.data.current_node_id, 'END_TRUE');
    assert.equal(endRes.data.status, 'ENDED');

    // 3. ChoiceLogs 3건 기록 확인
    const logsRes = await GET(`${BASE}/GameSessions(${sessionId})/logs`);
    assert.equal(logsRes.data.value.length, 3);

    // 4. EndingStats 집계 확인
    const statsRes = await GET(`${BASE}/EndingStats`);
    const trueEndingStat = statsRes.data.value.find((s) => s.ending_id === 'END_TRUE');
    assert.ok(trueEndingStat);
    assert.equal(trueEndingStat.reach_count, 1);
  });

  it('should reject selectChoice with 400 when session is already ENDED', async () => {
    await assert.rejects(
      () => POST(`${BASE}/GameSessions(${sessionId})/GameService.selectChoice`, { choice: 'A' }),
      (err) => (err.status ?? err.response?.status) === 400
    );
  });

  it('should reset session to N01 and clear ChoiceLogs', async () => {
    const resetRes = await POST(`${BASE}/GameSessions(${sessionId})/GameService.resetSession`, {});
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.data.current_node_id, 'N01');
    assert.equal(resetRes.data.status, 'PLAYING');

    const logsRes = await GET(`${BASE}/GameSessions(${sessionId})/logs`);
    assert.equal(logsRes.data.value.length, 0);
  });
});
