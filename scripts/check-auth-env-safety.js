const isCI = process.env.CI === "true";
const nodeEnv = process.env.NODE_ENV || "development";
const allowMock = process.env.NEXT_PUBLIC_SUPABASE_MOCK_AUTH === "true";

if (allowMock && (nodeEnv === "production" || isCI)) {
  console.error(
    "Unsafe auth config: NEXT_PUBLIC_SUPABASE_MOCK_AUTH=true is not allowed in production or CI builds.",
  );
  process.exit(1);
}

process.exit(0);
