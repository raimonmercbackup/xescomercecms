import * as migration_20261206_124329 from './20261206_124329';
import * as migration_20261210_141001 from './20261210_141001';
import * as migration_20261210_142930 from './20261210_142930';

export const migrations = [
  {
    up: migration_20261206_124329.up,
    down: migration_20261206_124329.down,
    name: '20261206_124329',
  },
  {
    up: migration_20261210_141001.up,
    down: migration_20261210_141001.down,
    name: '20261210_141001',
  },
  {
    up: migration_20261210_142930.up,
    down: migration_20261210_142930.down,
    name: '20261210_142930'
  },
];
