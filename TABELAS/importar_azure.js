#!/usr/bin/env node
/* eslint-disable no-console */

const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const dotenv = require("dotenv");
const {
  AzureKeyCredential,
  SearchIndexClient,
  SearchClient,
} = require("@azure/search-documents");

// Carrega .env da raiz do projeto (../.env), já que este script roda em /TABELAS.
// Fallback para comportamento padrão caso o arquivo não exista nesse caminho.
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });
dotenv.config();

const AZURE_SEARCH_ENDPOINT = process.env.AZURE_SEARCH_ENDPOINT;
const AZURE_SEARCH_KEY = process.env.AZURE_SEARCH_KEY;

if (!AZURE_SEARCH_ENDPOINT || !AZURE_SEARCH_KEY) {
  console.error(
    "Erro: defina as variaveis de ambiente AZURE_SEARCH_ENDPOINT e AZURE_SEARCH_KEY."
  );
  process.exit(1);
}

const CSV_FILES = [
  "curriculos_mg_rows.csv",
  "enem_questions_rows.csv",
  "pnld_livros_rows.csv",
  "questoes_enem_rows.csv",
];

const SAMPLE_SIZE = 200;
const BATCH_SIZE = 300;
const VECTOR_ALGORITHM_NAME = "hnsw-default";
const VECTOR_PROFILE_NAME = "vector-profile-default";

function parseCliOptions(argv) {
  const args = new Set(argv || []);
  const recreateIndex =
    args.has("--recreate-index") || process.env.AZURE_RECREATE_INDEX === "1";
  const force = args.has("--force") || process.env.AZURE_RECREATE_FORCE === "1";
  const showHelp = args.has("--help") || args.has("-h");

  return { recreateIndex, force, showHelp };
}

function printUsage() {
  console.log(`
Uso:
  node importar_azure.js [opcoes]

Opcoes:
  --recreate-index   Recria o indice se houver schema incompatível
  --force            Confirma operacao destrutiva ao recriar indice
  --help, -h         Exibe esta ajuda

Variaveis opcionais:
  AZURE_RECREATE_INDEX=1   Equivalente a --recreate-index
  AZURE_RECREATE_FORCE=1   Equivalente a --force
`);
}

function sanitizeFieldName(input, fallback = "field") {
  let value = String(input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .toLowerCase();

  if (!value) value = fallback;
  if (!/^[a-z]/.test(value)) value = `f_${value}`;
  return value;
}

function makeIndexNameFromFile(fileName) {
  const base = path.basename(fileName, path.extname(fileName));
  let name = sanitizeFieldName(base, "index").replace(/_/g, "-");
  name = name.replace(/-+/g, "-").replace(/^-+|-+$/g, "");
  if (!name) name = "index";
  return name.slice(0, 128);
}

function parsePossibleNumber(value) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (Number.isNaN(num)) return null;
  return num;
}

function parseEmbedding(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return null;
    const asNumbers = parsed.map((n) => Number(n));
    if (asNumbers.some((n) => Number.isNaN(n))) return null;
    return asNumbers;
  } catch {
    return null;
  }
}

function updateInference(stats, rawValue) {
  const value = rawValue == null ? "" : String(rawValue);
  const trimmed = value.trim();
  if (!trimmed) return;

  stats.nonEmpty += 1;

  const lower = trimmed.toLowerCase();
  if (lower !== "true" && lower !== "false") stats.booleanOnly = false;

  const num = parsePossibleNumber(trimmed);
  if (num == null) {
    stats.integerOnly = false;
    stats.numberOnly = false;
  } else {
    if (!Number.isInteger(num)) stats.integerOnly = false;
  }
}

function finalizeType(stats) {
  if (stats.nonEmpty === 0) return "Edm.String";
  if (stats.booleanOnly) return "Edm.Boolean";
  if (stats.integerOnly) return "Edm.Int64";
  if (stats.numberOnly) return "Edm.Double";
  return "Edm.String";
}

function normalizeValueByType(rawValue, type) {
  if (rawValue == null) return null;
  const value = String(rawValue).trim();
  if (!value) return null;

  if (type === "Edm.Boolean") {
    const lower = value.toLowerCase();
    if (lower === "true") return true;
    if (lower === "false") return false;
    return null;
  }

  if (type === "Edm.Int64" || type === "Edm.Double") {
    const num = Number(value);
    return Number.isNaN(num) ? null : num;
  }

  return value;
}

async function inferSchema(csvPath) {
  return new Promise((resolve, reject) => {
    const columnStats = {};
    let embeddingDimensions = null;
    let sampled = 0;

    const stream = fs
      .createReadStream(csvPath)
      .pipe(csv())
      .on("data", (row) => {
        sampled += 1;
        for (const [column, rawValue] of Object.entries(row)) {
          if (!columnStats[column]) {
            columnStats[column] = {
              nonEmpty: 0,
              booleanOnly: true,
              integerOnly: true,
              numberOnly: true,
            };
          }

          if (column === "embedding") {
            const emb = parseEmbedding(rawValue);
            if (emb && !embeddingDimensions) {
              embeddingDimensions = emb.length;
            }
          } else {
            updateInference(columnStats[column], rawValue);
          }
        }

        if (sampled >= SAMPLE_SIZE) {
          stream.destroy();
        }
      })
      .on("close", () => {
        const inferredColumns = {};
        for (const [column, stats] of Object.entries(columnStats)) {
          if (column === "embedding") continue;
          inferredColumns[column] = finalizeType(stats);
        }
        resolve({
          inferredColumns,
          embeddingDimensions: embeddingDimensions || 1536,
        });
      })
      .on("error", reject);
  });
}

function buildFieldMapping(headers) {
  const used = new Set();
  const mapping = {};

  for (const header of headers) {
    let base = sanitizeFieldName(header, "field");
    let candidate = base;
    let i = 2;
    while (used.has(candidate)) {
      candidate = `${base}_${i}`;
      i += 1;
    }
    used.add(candidate);
    mapping[header] = candidate;
  }

  if (!mapping.id) {
    mapping.id = "id";
  }

  return mapping;
}

function buildIndexDefinition(indexName, mapping, inferredColumns, embeddingDimensions) {
  const fields = [];
  const originalColumns = Object.keys(mapping);

  for (const originalColumn of originalColumns) {
    const fieldName = mapping[originalColumn];

    if (originalColumn === "embedding") {
      fields.push({
        name: fieldName,
        type: "Collection(Edm.Single)",
        searchable: true,
        vectorSearchDimensions: embeddingDimensions,
        vectorSearchProfileName: VECTOR_PROFILE_NAME,
      });
      continue;
    }

    if (fieldName === "id") {
      fields.push({
        name: "id",
        type: "Edm.String",
        key: true,
        filterable: true,
        sortable: true,
      });
      continue;
    }

    const type = inferredColumns[originalColumn] || "Edm.String";
    const field = {
      name: fieldName,
      type,
    };

    if (type === "Edm.String") {
      field.searchable = true;
      // Para texto livre/longo (ex.: content), evitar term indexing completo
      // que explode limite de 32766 bytes no Azure Search.
      field.filterable = false;
      field.sortable = false;
      field.facetable = false;
    } else {
      field.filterable = true;
      field.sortable = true;
      field.facetable = true;
    }

    fields.push(field);
  }

  if (!fields.some((f) => f.name === "id" && f.key)) {
    fields.unshift({
      name: "id",
      type: "Edm.String",
      key: true,
      filterable: true,
      sortable: true,
    });
  }

  return {
    name: indexName,
    fields,
    vectorSearch: {
      algorithms: [
        {
          name: VECTOR_ALGORITHM_NAME,
          kind: "hnsw",
        },
      ],
      profiles: [
        {
          name: VECTOR_PROFILE_NAME,
          algorithmConfigurationName: VECTOR_ALGORITHM_NAME,
        },
      ],
    },
  };
}

function mapRowToDocument(row, mapping, inferredColumns, rowNumber) {
  const doc = {};

  for (const [originalColumn, mappedField] of Object.entries(mapping)) {
    const rawValue = row[originalColumn];

    if (originalColumn === "embedding") {
      const emb = parseEmbedding(rawValue);
      if (emb) doc[mappedField] = emb;
      continue;
    }

    if (mappedField === "id") {
      const id = rawValue && String(rawValue).trim() ? String(rawValue).trim() : null;
      doc.id = id || `generated-${rowNumber}`;
      continue;
    }

    const type = inferredColumns[originalColumn] || "Edm.String";
    doc[mappedField] = normalizeValueByType(rawValue, type);
  }

  if (!doc.id) {
    doc.id = `generated-${rowNumber}`;
  }

  return doc;
}

async function uploadBatch(searchClient, docs, indexName) {
  if (!docs.length) return;
  const result = await searchClient.uploadDocuments(docs);
  const failed = result.results.filter((r) => !r.succeeded);
  if (failed.length > 0) {
    const example = failed[0];
    const exampleDoc = docs.find((d) => d.id === example.key);
    const errorParts = [
      `key=${example.key}`,
      example.statusCode != null ? `statusCode=${example.statusCode}` : null,
      example.errorMessage ? `errorMessage=${example.errorMessage}` : null,
      example.error?.message ? `error=${example.error.message}` : null,
    ].filter(Boolean);

    console.error(
      `[${indexName}] Falha de upload (amostra): ${errorParts.join(" | ")}`
    );
    if (exampleDoc) {
      const sample = JSON.stringify(exampleDoc).slice(0, 1200);
      console.error(`[${indexName}] Documento de exemplo (truncado): ${sample}`);
    }
    throw new Error(
      `Falha ao enviar ${failed.length} documentos para ${indexName}. Exemplo: ${errorParts.join(" | ")}`
    );
  }
}

async function processCsvFile(indexClient, fileName, options = {}) {
  const csvPath = path.resolve(__dirname, fileName);

  if (!fs.existsSync(csvPath)) {
    throw new Error(`Arquivo nao encontrado: ${csvPath}`);
  }

  const indexName = makeIndexNameFromFile(fileName);
  console.log(`\n[${fileName}] Inferindo schema...`);
  const { inferredColumns, embeddingDimensions } = await inferSchema(csvPath);

  const headers = Object.keys(inferredColumns);
  if (!headers.includes("id")) headers.unshift("id");
  if (!headers.includes("embedding")) headers.push("embedding");

  const mapping = buildFieldMapping(headers);
  if (!mapping.id) mapping.id = "id";
  if (mapping.id !== "id") {
    mapping.id = "id";
  }

  if (headers.includes("embedding")) {
    mapping.embedding = mapping.embedding || "embedding";
  }

  const indexDefinition = buildIndexDefinition(
    indexName,
    mapping,
    inferredColumns,
    embeddingDimensions
  );

  console.log(`[${fileName}] Criando/atualizando indice: ${indexName}`);
  try {
    await indexClient.createOrUpdateIndex(indexDefinition);
  } catch (err) {
    const message = String(err?.message || err || "");
    if (message.includes("cannot be changed") || message.includes("cannot be modified")) {
      if (options.recreateIndex) {
        if (!options.force) {
          throw new Error(
            `Schema incompatível no índice ${indexName}. Operação de recriação é destrutiva; rode com --recreate-index --force para confirmar.`
          );
        }
        console.warn(
          `[${fileName}] Schema incompatível no índice existente. Recriando índice ${indexName}...`
        );
        await indexClient.deleteIndex(indexName).catch(() => {});
        await indexClient.createOrUpdateIndex(indexDefinition);
      } else {
        throw new Error(
          `Schema incompatível no índice ${indexName}. Rode novamente com --recreate-index para recriar o índice.`
        );
      }
    } else {
      throw err;
    }
  }

  const credential = new AzureKeyCredential(AZURE_SEARCH_KEY);
  const searchClient = new SearchClient(AZURE_SEARCH_ENDPOINT, indexName, credential);

  console.log(
    `[${fileName}] Iniciando upload em lotes (batch=${BATCH_SIZE})...`
  );

  await new Promise((resolve, reject) => {
    const docs = [];
    let rowNumber = 0;
    let uploaded = 0;
    let chain = Promise.resolve();
    const parser = fs.createReadStream(csvPath).pipe(csv());

    parser.on("data", (row) => {
      rowNumber += 1;
      const doc = mapRowToDocument(row, mapping, inferredColumns, rowNumber);
      docs.push(doc);

      if (docs.length >= BATCH_SIZE) {
        const batch = docs.splice(0, docs.length);
        parser.pause();
        chain = chain
          .then(async () => {
            await uploadBatch(searchClient, batch, indexName);
            uploaded += batch.length;
            if (uploaded % 1000 === 0) {
              console.log(`[${fileName}] ${uploaded} documentos enviados...`);
            }
          })
          .then(() => parser.resume())
          .catch(reject);
      }
    });

    parser.on("end", () => {
      chain
        .then(async () => {
          if (docs.length) {
            await uploadBatch(searchClient, docs, indexName);
            uploaded += docs.length;
          }
          console.log(`[${fileName}] Concluido. Total enviado: ${uploaded}`);
          resolve();
        })
        .catch(reject);
    });

    parser.on("error", reject);
  });
}

async function main() {
  const options = parseCliOptions(process.argv.slice(2));
  if (options.showHelp) {
    printUsage();
    return;
  }

  const credential = new AzureKeyCredential(AZURE_SEARCH_KEY);
  const indexClient = new SearchIndexClient(AZURE_SEARCH_ENDPOINT, credential);

  console.log(
    `Importacao para Azure AI Search iniciada. recreateIndex=${options.recreateIndex}, force=${options.force}`
  );
  for (const fileName of CSV_FILES) {
    await processCsvFile(indexClient, fileName, options);
  }
  console.log("\nTodos os arquivos foram processados com sucesso.");
}

main().catch((err) => {
  console.error("\nErro durante a importacao:", err.message);
  process.exit(1);
});

