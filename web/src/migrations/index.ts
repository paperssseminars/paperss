import * as migration_20261220_164348_initial from './20261220_164348_initial';
import * as migration_20261222_125419_member_profiles from './20261222_125419_member_profiles';

export const migrations = [
  {
    up: migration_20261220_164348_initial.up,
    down: migration_20261220_164348_initial.down,
    name: '20261220_164348_initial',
  },
  {
    up: migration_20261222_125419_member_profiles.up,
    down: migration_20261222_125419_member_profiles.down,
    name: '20261222_125419_member_profiles'
  },
];
