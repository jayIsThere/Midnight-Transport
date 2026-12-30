import cds from '@sap/cds';

export default cds.service.impl(async function () {
  const { StoryNodes, GameSessions, ChoiceLogs } = this.entities;
  const { SELECT, UPDATE, INSERT, DELETE } = cds.ql;

  // 세션 생성 시 초기 노드 정보 함께 반환
  this.after('CREATE', GameSessions, async (session) => {
    session.currentNode = await SELECT.one.from(StoryNodes).where({ node_id: session.current_node_id });
  });

  // Action: selectChoice
  this.on('selectChoice', GameSessions, async (req) => {
    const { ID } = req.params[0];
    const { choice } = req.data;
    
    if (choice !== 'A' && choice !== 'B') {
      return req.error(400, "Choice must be 'A' or 'B'.");
    }

    const session = await SELECT.one.from(GameSessions).where({ ID });
    if (!session) return req.error(404, 'Session not found.');
    if (session.status === 'ENDED') {
      return req.error(400, 'Session already ended. Reset required.');
    }

    const currentNode = await SELECT.one.from(StoryNodes).where({ node_id: session.current_node_id });
    const nextNodeId = choice === 'A' ? currentNode?.choice_a_next : currentNode?.choice_b_next;
    if (!nextNodeId) return req.error(400, 'Invalid choice.');

    const nextNode = await SELECT.one.from(StoryNodes).where({ node_id: nextNodeId });
    if (!nextNode) return req.error(400, 'Target node not found.');

    const newStatus = nextNode.is_ending ? 'ENDED' : 'PLAYING';

    await INSERT.into(ChoiceLogs).entries({
      session_ID: ID,
      from_node_id: session.current_node_id,
      choice,
      to_node_id: nextNode.node_id
    });

    await UPDATE(GameSessions).set({
      current_node_id: nextNode.node_id,
      status: newStatus
    }).where({ ID });

    return { ...session, current_node_id: nextNode.node_id, status: newStatus, currentNode: nextNode };
  });

  // Action: resetSession
  this.on('resetSession', GameSessions, async (req) => {
    const { ID } = req.params[0];
    const session = await SELECT.one.from(GameSessions).where({ ID });
    if (!session) return req.error(404, 'Session not found.');

    await DELETE.from(ChoiceLogs).where({ session_ID: ID });

    await UPDATE(GameSessions).set({
      current_node_id: 'N01',
      status: 'PLAYING'
    }).where({ ID });

    const startNode = await SELECT.one.from(StoryNodes).where({ node_id: 'N01' });
    return { ...session, current_node_id: 'N01', status: 'PLAYING', currentNode: startNode };
  });
});
