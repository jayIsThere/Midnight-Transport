namespace sap.soundnovel;

using { managed, cuid } from '@sap/cds/common';

entity StoryNodes {
  key node_id       : String(10);
      title         : localized String(60);
      story_text    : localized String(2000);
      bg_key        : String(20);
      bgm_key       : String(20);
      choice_a_text : localized String(100);
      choice_a_next : String(10);
      choice_b_text : localized String(100);
      choice_b_next : String(10);
      is_ending     : Boolean default false;
}

entity GameSessions : managed {
  key ID              : UUID;
      player_name     : String(30) default 'Consultant';
      current_node_id : String(10) default 'N01';
      status          : String(10) default 'PLAYING';
      currentNode     : Association to StoryNodes on currentNode.node_id = current_node_id;
      logs            : Composition of many ChoiceLogs on logs.session = $self;
}

entity ChoiceLogs : cuid {
  session       : Association to GameSessions;
  from_node_id  : String(10);
  choice        : String(1);
  to_node_id    : String(10);
  chosen_at     : Timestamp @cds.on.insert: $now;
}
