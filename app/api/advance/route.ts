import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { advanceQuarter } from "@/lib/simulation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  ensureProfileExists,
  fetchOrCreateGame,
  mapRowToGameState,
  updateGameRow,
  insertTurnRow,
  fetchTurnSummary,
} from "@/services/game";

const decisionsSchema = z.object({
  price: z.number().min(0).max(1_000_000),
  newEngineers: z.number().int().min(0).max(100),
  newSales: z.number().int().min(0).max(100),
  salaryPct: z.number().int().min(50).max(200),
});

type DecisionsInput = z.infer<typeof decisionsSchema>;

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rawBody = await request.json();
    const parsed = decisionsSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const decisions: DecisionsInput = parsed.data;

    await ensureProfileExists(supabase, user.id);

    const existingGame = await fetchOrCreateGame(supabase, user.id);
    if (!existingGame) {
      return NextResponse.json(
        { error: "Unable to load or create game state" },
        { status: 500 }
      );
    }

    const currentState = mapRowToGameState(existingGame);
    if (currentState.status !== "active") {
      const { recentTurns, cumulativeProfit } = await fetchTurnSummary(
        supabase,
        existingGame.id
      );

      return NextResponse.json({
        game: currentState,
        metrics: null,
        recentTurns,
        cumulativeProfit,
      });
    }

    const { state: nextState, metrics } = advanceQuarter(
      currentState,
      decisions
    );

    const updatedGame = await updateGameRow(supabase, existingGame.id, nextState);

    if (!updatedGame) {
      return NextResponse.json(
        { error: "Failed to update game state" },
        { status: 500 }
      );
    }

    await insertTurnRow(supabase, updatedGame.id, nextState, metrics);

    const { recentTurns, cumulativeProfit } = await fetchTurnSummary(
      supabase,
      updatedGame.id
    );

    return NextResponse.json({
      game: nextState,
      metrics,
      recentTurns,
      cumulativeProfit,
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected server error" },
      { status: 500 }
    );
  }
}

