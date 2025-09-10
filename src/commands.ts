import { ExtensionContext, commands, window } from "vscode";
import { excludeFiles, includeFile } from "./config";
import { $log, hiddenFilesProvider } from "./utils";

interface VsCodeFile {
  path: string;
}

export const hide = (...args: [VsCodeFile, Array<VsCodeFile>]): void => {
  const [, files] = args;
  const filesToExclude = files
    .filter((file) => typeof file.path === "string")
    .map((file) => file.path);

  excludeFiles(filesToExclude);
  refresh();
};

export const show = (fileRelativePath: string): void => {
  includeFile(fileRelativePath);
  refresh();
};

export const refresh = (): void => {
  setTimeout(() => {
    if (hiddenFilesProvider) {
      // Refresh HIDDEN FILES view
      hiddenFilesProvider.refresh();

      // Refresh EXPLORER view
      commands.executeCommand("workbench.files.action.refreshFilesExplorer");
    }
  }, 1000);
};

export const searchHidden = (): void => {
  const input = window.createInputBox();
  input.placeholder = "Search hidden files";
  input.prompt = "Type to filter hidden files (ESC to clear)";

  let keepFilter = false;

  const onChange = (value: string) => {
    try {
      if (hiddenFilesProvider && typeof (hiddenFilesProvider as any).setSearch === "function") {
        (hiddenFilesProvider as any).setSearch(value);
      }
    } catch (e) {
      $log(e);
    }
  };

  input.onDidChangeValue(onChange);

  input.onDidAccept(() => {
    keepFilter = true;
    input.hide();
  });

  input.onDidHide(() => {
    // clear search when input is closed with ESC
    try {
      if (!keepFilter && hiddenFilesProvider && typeof (hiddenFilesProvider as any).setSearch === "function") {
        (hiddenFilesProvider as any).setSearch("");
      }
    } catch (e) {
      $log(e);
    }
    input.dispose();
  });

  input.show();
};

export const registerCommands = (context: ExtensionContext) => {
  const hideFilesCommands: Array<[string, (...args: any[]) => any]> = [
    ["hide-files.hide", hide],
    ["hide-files.show", show],
    ["hide-files.refresh", refresh],
    ["hide-files.search", searchHidden],
  ];

  for (const [command, handler] of hideFilesCommands) {
    context.subscriptions.push(commands.registerCommand(command, handler));
    $log(`Registred command ${command}`);
  }
};
