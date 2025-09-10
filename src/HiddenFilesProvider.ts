import {
  TreeDataProvider,
  TreeItem,
  EventEmitter,
  Event,
  Command,
  TreeItemCollapsibleState,
} from "vscode";
import { getExludedFiles } from "./config";

export class HiddenFilesProvider implements TreeDataProvider<TreeItem> {
  private searchText: string = "";

  constructor() {}

  getTreeItem(element: TreeItem): TreeItem {
    return element;
  }

  getChildren(element?: TreeItem) {
    const files = getExludedFiles();

    const filteredFiles = this.searchText
      ? files.filter((f) =>
          f.toLowerCase().includes(this.searchText.toLowerCase())
        )
      : files;

    return filteredFiles.map((file) => {
      const item = new File(file, {
        command: "hide-files.show",
        title: "Show",
        arguments: [file],
      });

      return item;
    });
  }

  setSearch(text?: string) {
    this.searchText = text ?? "";
    this.refresh();
  }

  private _onDidChangeTreeData: EventEmitter<
    TreeItem | undefined | null | void
  > = new EventEmitter<TreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: Event<TreeItem | undefined | null | void> =
    this._onDidChangeTreeData.event;

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }
}

class File extends TreeItem {
  constructor(public readonly label: string, command: Command) {
    super(label, TreeItemCollapsibleState.None);

    this.command = command;
  }
}
