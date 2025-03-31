import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as path from 'path';

export function activate(context: vscode.ExtensionContext) {
	console.log('Extension "vscode-pint" is now active!');

	let disposable = vscode.workspace.onDidSaveTextDocument((document) => {
		// Only process files with the "php" language ID
		if (document.languageId === 'php') {
			// Resolve the workspace folder containing the saved file
			const workspaceFolder = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;
			if (workspaceFolder) {
				setTimeout(() => {
					// Resolve the relative file path and escape it for the shell command
					const relativeFilePath = path.relative(workspaceFolder, document.fileName);
					const command = `./vendor/bin/pint "${relativeFilePath}"`;
					exec(command, { cwd: workspaceFolder }, (error, stdout, stderr) => {
						if (error) {
							vscode.window.showErrorMessage(`Error running Pint: ${error.message}`);
							console.error(`Error: ${error.message}`);
							return;
						}
						if (stderr) {
							vscode.window.showWarningMessage(`Pint warnings: ${stderr}`);
							console.warn(`Warnings: ${stderr}`);
						}
						vscode.window.showInformationMessage(`Pint executed successfully: ${stdout}`);
						console.log(`Output: ${stdout}`);
					});
				}, 200); // Delay to ensure the file is saved
			} else {
				vscode.window.showErrorMessage('No workspace folder found for the saved file.');
				console.error('No workspace folder found for the saved file.');
			}
		} else {
			// Log and notify for unsupported file types
			vscode.window.showInformationMessage(`Unsupported file type: ${document.languageId}`);
			console.log(`Unsupported file type: ${document.languageId}`);
		}
	});

	context.subscriptions.push(disposable);
}

export function deactivate() {
	console.log('Extension "vscode-pint" is now deactivated.');
}
