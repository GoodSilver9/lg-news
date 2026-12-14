import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/lib/**/*.ts"],
      // cache.ts 와 board-data.ts 는 Next.js 캐시 지시어를 감싼 파일이라 단위 테스트로 돌릴 수 없다.
      exclude: [
        "src/lib/**/*.test.ts",
        "src/lib/**/types.ts",
        "src/lib/news/cache.ts",
        "src/lib/news/board-data.ts",
      ],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});
