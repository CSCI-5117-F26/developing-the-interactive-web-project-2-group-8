# Module 2 Group Assignment

CSCI 5117, Fall 2026, [assignment description](https://canvas.umn.edu/courses/579310/pages/project-2)

## App Info:

- Team Name: The Moneyed Monkeys 🦧
- App Name: RegExtra
- App Link: [RegExtra](https://developing-the-interactive-web-proj-murex.vercel.app/)

### Students

- Nick Hinds, hinds084@umn.edu
- Russell Shaver, shave083@umn.edu
- Marko Krstulovic, krstu002@umn.edu
- Tayler Miller, mil00154@umn.edu

## Key Features

**Describe the most challenging features you implemented
(one sentence per bullet, maximum 4 bullets):**

- Our **Blockly Editor** for RegEx allows drag and drop and complex expression nesting, accompanied with tab-structured workspaces for regexes, test strings, and previews.
- **Synchronous highlighting in text preview panes**, actively showing results of regexes changes alongside line and column pointers.
- **Pipelines** executesstructured workflows with existing regexes loaded from a user's library, allowing for complex text processing. 
- **Dynamic Themes** allow personalizable color schemes and accessibility support for colorblind users, syncing across devices. 

Which (if any) device integration(s) does your app support?

- Install prompt to home screen!

Which (if any) progressive web app feature(s) does your app support?

- Install to home screen!
- Offline mode service workers!

## Mockup images

[https://docs.google.com/presentation/d/1ct48P6TKdvqzulLo29bgrOCmktOccNv2uHT9fpPA4EY/edit?usp=sharing](https://docs.google.com/presentation/d/1ct48P6TKdvqzulLo29bgrOCmktOccNv2uHT9fpPA4EY/edit?usp=sharing)

## Testing Notes

**Is there anything special we need to know in order to effectively test your app? (optional):**

- Many dependencies, so initial load time takes a bit. This does not persist past initial optimization. After that it runs extremely smooth!!! Recommended to run ```npm run build``` and ```npm run preview``` to avoid waiting on optimization at load time. That or use the vercel deploy once it's been spun up.
- For offline mode to work, you need connection to load the page at least once so the service workers can cache.
- We recognize that the requirements for the project deny access to non-logged-in users to core functionalities. We have covered this technical requirement for any personal data. We felt that it was core to our app behavior to expose basic exploration with the app features to non-logged-in users. Please note that we do still have proper log-in restrictions.

## Screenshots of Site (complete)

**[Add a screenshot of each key page](https://stackoverflow.com/questions/10189356/how-to-add-screenshot-to-readmes-in-github-repository)
along with a very brief caption:**

**Login**: A user can access Match, Substitution, or Extraction without logging in, but saving is locked behind login. Here you can create an account or login.

![Login Page](screenshots/Login.png)

**Match**: A user can create a Blockly version of a RegEx and load an input string. Both of these can be saved, renamed, or deleted.

![Match Page](screenshots/Match.png)

**Substitution**: Like match, but Subsitution also replaces all matches with specifically entered text.

![Substitution Page](screenshots/Substitution.png)

**Extraction**: Like match, but Extraction also allows entry of a tempalte to select and format all matches.

![Extraction Page](screenshots/Extraction.png)

**Pipelines**: Add multiple RegEx in a linear workflow, allowing for drag-and-dropping the RegEx to order. Clicking opens up settings in order to swap between Substitution/Extraction and specification of required strings. This also allowsfor saving and renaming and shows pipeline input and output.

![Pipelines Page](screenshots/Pipelines.png)

**Community**: Shows all RegEx that users have deemed suitable to publish to the public.

![Community Page](screenshots/Community.png)

**My Library**: User data supporting created RegEx data, saved input strings, and saved pipelines. It supports Folder structure and searching.

![My Library Page](screenshots/MyLibrary.png)

**Themes**: Supports dynamic color themes for accessibility and syncs across devices.

![Themes Page](screenshots/Themes.png)

**Account**: Simple account features including changing usernames, logging out, and account deletion.

![Account Page](screenshots/Account.png)


## External Dependencies

**Document integrations with 3rd Party code or services here.
Please do not document required libraries (e.g., VUE, Firebase, vuefire).**

- Tailwind CSS: Used for massive CSS styling.
- ShadCN-Svelte: Used for reusable component based frameworks in order to standardize and simplify frontend creation.
- PaneForge: Used for handling our resizable panes (ShadCN dependency).
- Mongo-Adapter: Svelte connector for Mongo-DB.
- **Blockly**: Massive usage as a drag and drop block editor for workspaces.
- **CodeMirror**: Rich Text Editor for active highlighting of regex matches.
- **DnD-Kit**: Drag-n-Drop interface support.
- Lucide Svelte: Icons and formatting options.
- **Corvus**: Library used for exporting RegEx into different RegEx languages.

**If there's anything else you would like to disclose about how your project
relied on external code, expertise, or anything else, please disclose that
here:**

- We used AI as a guidance tool, not as an implementor:
  - Particularly difficult merge conflicts were prompted for avenues of reoslution.
  - Drawing lines for pipelines and general drag-and-drop (not implemented, but prompted for strategy on how to draw/access breakpoints).
  - Asked to help review color schems and hex codes for the colorblind team members.
  - Asked for help on how components could send data between parents and children.
  - Asked for help on determining how minified JS worked on Regex101's coding editor for inspiration.

# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@1.3.0 create --template minimal --types ts --add prettier eslint --install npm ./
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.
