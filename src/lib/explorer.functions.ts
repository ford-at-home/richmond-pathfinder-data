import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Only the pinned, already-public source outputs are available through this function.
export const getExplorerDataset = createServerFn({ method: "GET" })
  .inputValidator(z.object({ dataset: z.string() }))
  .handler(async ({ data }) => {
    // csvParseRows, not csvParse: csvParse compiles a row reader with
    // `new Function`, which the published server refuses inside a request.
    const { csvParseRows } = await import("d3-dsv");
    let raw: string;
    if (data.dataset === "history") {
      raw = (await import("../../data/source/output/richmond_panel_2010_2025.csv?raw")).default;
    } else if (data.dataset === "excluded") {
      raw = (await import("../../data/source/output/coverage_excluded.csv?raw")).default;
    } else if (data.dataset === "training") {
      raw = (await import("../../data/source/research/ccwa_training_programs_2026.csv?raw"))
        .default;
    } else {
      raw = (await import("../../data/source/output/richmond_exposure_2025.csv?raw")).default;
    }
    const [columns = [], ...body] = csvParseRows(raw);
    return {
      columns,
      rows: body.map((cells) => Object.fromEntries(columns.map((key, i) => [key, cells[i] ?? ""]))),
    };
  });
