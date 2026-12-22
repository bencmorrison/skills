# skills

Just another LLM Skills Repo

| Skill | What it does | Needs |
| --- | --- | --- |
| [`herdr`](skills/herdr/README.md) | Sends delegated work to separate Herdr agent terminals instead of in-process subagents | [herdr-core](https://herdr.dev/core/), some setup files |
| [`coordinator`](skills/coordinator/README.md) | Turns an agent into a coordinator that splits work up, hands it out and tracks it, without doing any itself | The `herdr` skill and its setup |

My skill for [shale](https://github.com/bencmorrison/shale), a layered dotfile manager, lives in [that repo](https://github.com/bencmorrison/shale/tree/HEAD/skills/shale).

## Install

With the [`skills` CLI](https://github.com/vercel-labs/skills):

```sh
npx skills add bencmorrison/skills -g --skill herdr --skill coordinator
```

Then follow the skill's README, linked above. Both skills need setup before they work.

## Tests

These need Node.js, and Python 3.11 or later.

```sh
node --test tests/*.test.mjs
```

## License

[MIT](LICENSE)
