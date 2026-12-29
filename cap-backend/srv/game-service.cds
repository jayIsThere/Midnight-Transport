using { sap.soundnovel as db } from '../db/schema';

service GameService @(path: '/odata/v4/game') {

  entity StoryNodes as projection on db.StoryNodes;

  entity GameSessions as projection on db.GameSessions actions {
    action selectChoice(choice: String(1)) returns GameSessions;
    action resetSession() returns GameSessions;
  };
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
