import { defineModule } from "@aihot/contracts/modules";

// The source notes and hand-checked briefs are published in Chinese.
export default defineModule({
  name: "watch",
  pages: [{ path: "watch", file: "web/page.tsx", id: "watch" }],
});
