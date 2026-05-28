#!/usr/bin/env node
/* eslint-disable no-console */

const path = require("path");
const { spawn } = require("child_process");

const scriptPath = path.resolve(__dirname, "TABELAS", "importar_azure.js");
const scriptDir = path.dirname(scriptPath);
const forwardedArgs = process.argv.slice(2);

const child = spawn(process.execPath, [scriptPath, ...forwardedArgs], {
  cwd: scriptDir,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code) => {
  process.exit(code ?? 1);
});

child.on("error", (err) => {
  console.error("Erro ao executar importacao:", err.message);
  process.exit(1);
});

