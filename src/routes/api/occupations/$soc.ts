import { createFileRoute } from "@tanstack/react-router";

import { occupationRecord } from "@/content/model";

/**
 * One occupation as data: its facts, the training programs that name it, and
 * what published reports conclude about it, each with its source. Read-only
 * and public; everything here is already published by someone else or by the
 * study.
 */
export const Route = createFileRoute("/api/occupations/$soc")({
  server: {
    handlers: {
      GET: ({ params }) => {
        const record = occupationRecord(params.soc);
        if (!record) {
          return Response.json(
            { error: "No record for this occupation code yet.", soc: params.soc },
            { status: 404 },
          );
        }
        return Response.json(record, {
          headers: {
            "cache-control": "public, max-age=3600",
            "access-control-allow-origin": "*",
          },
        });
      },
    },
  },
});
