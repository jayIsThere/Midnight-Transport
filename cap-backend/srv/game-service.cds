using { sap.soundnovel as db } from '../db/schema';

service GameService @(path: '/odata/v4/game') {

  entity StoryNodes as projection on db.StoryNodes;

  @cds.redirection.target
  entity GameSessions as projection on db.GameSessions actions {
    action selectChoice(choice: String(1)) returns GameSessions;
    action resetSession() returns GameSessions;
  };

  @readonly
  entity EndingStats as select from db.GameSessions {
    key current_node_id as ending_id,
        count(ID)       as reach_count : Integer
  } where status = 'ENDED' group by current_node_id;
}

annotate GameService.StoryNodes with @(
  UI.LineItem: [
    { Value: node_id, Label: 'Node ID' },
    { Value: title, Label: 'Scene Title' },
    { Value: bg_key, Label: 'Background' },
    { Value: bgm_key, Label: 'BGM' },
    { Value: is_ending, Label: 'Ending?' }
  ]
);

annotate GameService.GameSessions with @(
  UI.LineItem: [
    { Value: player_name, Label: 'Player' },
    { Value: current_node_id, Label: 'Current Node' },
    { Value: status, Label: 'Status' },
    { Value: modifiedAt, Label: 'Last Updated' }
  ],
  UI.Facets: [
    {
      $Type  : 'UI.ReferenceFacet',
      Label  : 'Choice History',
      Target : 'logs/@UI.LineItem'
    }
  ]
);

annotate GameService.ChoiceLogs with @(
  UI.LineItem: [
    { Value: from_node_id, Label: 'From Node' },
    { Value: choice, Label: 'Choice' },
    { Value: to_node_id, Label: 'To Node' },
    { Value: chosen_at, Label: 'Timestamp' }
  ]
);

annotate GameService.EndingStats with @(
  UI.LineItem: [
    { Value: ending_id, Label: 'Ending ID' },
    { Value: reach_count, Label: 'Reached Count' }
  ]
);
