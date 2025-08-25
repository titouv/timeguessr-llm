import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/index.tsx"),
  route("/methodology", "routes/methodology.tsx"),
  route("/data", "routes/data.tsx"),
  route("/leaderboard", "routes/leaderboard.tsx"),
  route("/compare", "routes/compare.tsx"),
  route("/explore", "routes/explore.tsx"),
  route("/upload", "routes/upload.tsx"),
  route("/api/predict", "routes/api.predict.ts"),
] satisfies RouteConfig;
