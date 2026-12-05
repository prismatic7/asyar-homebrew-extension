import { ExtensionContext } from 'asyar-sdk/worker';
import { CommandArgs, execSh, firstLine, serveCommands, str } from './kit';
import manifest from '../manifest.json';

/**
 * Homebrew launcher commands.
 *
 * Output rides on `shell.spawn(background: false)`: the host records every
 * spawn in `runs_history` (label = command line, tail = output) and the Runs
 * view renders it. Never call a service whose permission the manifest does not
 * declare — the launcher withholds *all* permissions for an extension whose
 * declared set exceeds recorded consent, and the failure is silent.
 */

const BREW = '/opt/homebrew/bin/brew';
const EXT_ID = 'com.prismatic7.homebrew';

const context = new ExtensionContext();

/**
 * A formula or cask name: no leading `-`, no whitespace.
 *
 * Callers also pass `--` before it. The regex alone would be enough — `brew`
 * accepts `--`, so either guard holds — but both together are what the argv
 * boundary rule asks for, and `--` is the one that survives a regex mistake.
 */
function formula(args: CommandArgs): string {
  const name = str(args, 'formula');
  if (!name) throw new Error('no formula given');
  if (name.startsWith('-') || /\s/.test(name)) throw new Error(`bad formula name: ${name}`);
  return name;
}

function brew(argv: string[], timeoutMs = 900_000) {
  return execSh(context, BREW, argv, { showRun: true, timeoutMs });
}

serveCommands(context, EXT_ID, manifest, {

  outdated: async () => {
    await brew(['outdated']);
    return '';
  },

  search: async (args: CommandArgs) => {
    const query = str(args, 'query');
    if (!query) throw new Error('no query given');
    // `--` because the query is a bare positional and a query may legitimately
    // start with `/` (a regex) or `-`. `brew search -x` is a usage error;
    // `brew search -- -x` searches for the text `-x`.
    await brew(['search', '--', query], 120_000);
    return '';
  },

  info: async (args: CommandArgs) => {
    await brew(['info', '--', formula(args)], 120_000);
    return '';
  },

  install: async (args: CommandArgs) => {
    await brew(['install', '--', formula(args)]);
    return `brew install ${formula(args)}`;
  },

  upgrade: async (args: CommandArgs) => {
    await brew(['upgrade', '--', formula(args)]);
    return `brew upgrade ${formula(args)}`;
  },

  'upgrade-all': async () => {
    await brew(['upgrade']);
    return '';
  },

  cleanup: async () => {
    const result = await brew(['cleanup'], 600_000);
    if (result.code !== 0) throw new Error(firstLine(result.stderr, `brew cleanup exited ${result.code}`));
    return `Cleanup: ${firstLine(result.stdout, 'done')}`;
  },

  doctor: async () => {
    // brew doctor exits 1 when it merely finds warnings, and the host marks a
    // run failed on any non-zero exit — normalise 0 and 1 to success.
    await execSh(context, BREW, ['doctor'], {
      showRun: true,
      timeoutMs: 300_000,
      shellSuffix: '; ec=$?; [ "$ec" -le 1 ] || exit "$ec"',
    });
    return '';
  },

  services: async () => {
    await brew(['services', 'list'], 120_000);
    return '';
  },
});
